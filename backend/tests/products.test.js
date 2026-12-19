import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import User, { USER_ROLES } from '../src/models/User.js';
import Product from '../src/models/Product.js';
import { uploadListingImages } from '../src/services/cloudinaryService.js';

const app = createApp();
const TEST_DB_URI = process.env.TEST_MONGODB_URI || 'mongodb://localhost:27017/cloud-wardrobe-test-products';

let dbAvailable = false;

const VALID_LISTING_PAYLOAD = {
  title: 'Royal Emerald Zari Lehenga',
  categorySlug: 'ethnic-wear',
  gender: 'Women',
  brand: 'Atelier Royale',
  size: 'M',
  condition: 'Like New',
  occasionSlug: 'wedding',
  description: 'Hand-embroidered emerald silk lehenga with zari organza dupatta.',
  pricePerDay: 1500,
  securityDeposit: 3000,
  deliveryCharge: 120,
  deliveryDetails: 'Pan-India courier',
  images: [{ url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800', publicId: '' }],
};

describe('Cloud-Wardrobe Products — Auth, Validation & Cloudinary Config', () => {
  it('POST /api/products blocks unauthenticated requests', async () => {
    const res = await request(app).post('/api/products').send(VALID_LISTING_PAYLOAD);
    assert.equal(res.status, 401);
  });

  it('GET /api/admin/listings blocks unauthenticated requests', async () => {
    const res = await request(app).get('/api/admin/listings');
    assert.equal(res.status, 401);
  });

  it('uploadListingImages fails honestly with 503 when Cloudinary is unconfigured', async () => {
    await assert.rejects(
      () => uploadListingImages([{ buffer: Buffer.from('fake') }]),
      (err) => err.statusCode === 503 && /not configured/i.test(err.message)
    );
  });
});

describe('Cloud-Wardrobe Products — Lifecycle, Versioning & Admin Moderation', () => {
  before(async () => {
    try {
      await mongoose.connect(TEST_DB_URI, { serverSelectionTimeoutMS: 2000 });
      await Promise.all([User.deleteMany({}), Product.deleteMany({})]);
      dbAvailable = true;
    } catch {
      dbAvailable = false;
    }
  });

  after(async () => {
    if (dbAvailable) {
      await Promise.all([User.deleteMany({}), Product.deleteMany({})]);
      await mongoose.disconnect();
    }
  });

  it('enforces pending approval, ownership, major-edit revision versioning, minor availability, and admin moderation', async (t) => {
    if (!dbAvailable) {
      t.skip('MongoDB is not running locally; skipping DB-backed product tests.');
      return;
    }

    const ownerAgent = request.agent(app);
    const otherCustomerAgent = request.agent(app);
    const adminAgent = request.agent(app);

    await ownerAgent.post('/api/auth/register').send({
      name: 'Owner Customer',
      email: 'owner@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    });

    await otherCustomerAgent.post('/api/auth/register').send({
      name: 'Other Customer',
      email: 'other@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    });

    await User.create({
      name: 'Platform Admin',
      email: 'admin-prod@example.com',
      password: 'AdminPassword123',
      role: USER_ROLES.ADMIN,
    });

    await adminAgent.post('/api/auth/login').send({
      email: 'admin-prod@example.com',
      password: 'AdminPassword123',
      portal: 'admin',
    });

    // 1. Customer creates listing -> starts pending, hidden from public
    const createRes = await ownerAgent.post('/api/products').send(VALID_LISTING_PAYLOAD);
    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.listing.approvalStatus, 'pending');
    assert.equal(createRes.body.listing.listingStatus, 'pending');
    const listingId = createRes.body.listing._id;

    const pubBeforeApprove = await request(app).get('/api/products');
    assert.equal(pubBeforeApprove.status, 200);
    assert.equal(pubBeforeApprove.body.products.length, 0);

    // 2. Other customer cannot view/edit/archive owner's listing
    const otherGet = await otherCustomerAgent.get(`/api/products/my/${listingId}`);
    assert.equal(otherGet.status, 404);

    // 3. Customer cannot access admin moderation endpoints
    const custAdminAttempt = await ownerAgent.patch(`/api/admin/listings/${listingId}/approve`);
    assert.equal(custAdminAttempt.status, 403);

    // 4. Admin rejects listing with remarks -> owner sees remarks -> owner edits & resubmits
    const rejectRes = await adminAgent
      .patch(`/api/admin/listings/${listingId}/reject`)
      .send({ remarks: 'Please add clearer fabric details.' });
    assert.equal(rejectRes.status, 200);
    assert.equal(rejectRes.body.listing.approvalStatus, 'rejected');

    const resubmitRes = await ownerAgent
      .patch(`/api/products/my/${listingId}`)
      .send({ title: 'Royal Emerald Zari Silk Lehenga' });
    assert.equal(resubmitRes.status, 200);
    assert.equal(resubmitRes.body.listing.approvalStatus, 'pending');

    // 5. Admin approves listing -> appears publicly without private owner email
    const approveRes = await adminAgent.patch(`/api/admin/listings/${listingId}/approve`);
    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.body.listing.approvalStatus, 'approved');

    const pubAfterApprove = await request(app).get('/api/products');
    assert.equal(pubAfterApprove.status, 200);
    assert.equal(pubAfterApprove.body.products.length, 1);
    assert.equal(pubAfterApprove.body.products[0].title, 'Royal Emerald Zari Silk Lehenga');
    assert.equal(pubAfterApprove.body.products[0].owner.email, undefined);

    // 6. Major edit on approved listing creates pendingRevision; old version stays public
    const revRes = await ownerAgent.patch(`/api/products/my/${listingId}`).send({
      title: 'Updated Luxury Bridal Lehenga',
      pricePerDay: 2200,
    });
    assert.equal(revRes.status, 200);
    assert.equal(revRes.body.revisionCreated, true);
    assert.equal(revRes.body.listing.hasPendingRevision, true);

    const pubDuringRev = await request(app).get(`/api/products/${listingId}`);
    assert.equal(pubDuringRev.status, 200);
    assert.equal(pubDuringRev.body.product.title, 'Royal Emerald Zari Silk Lehenga');
    assert.equal(pubDuringRev.body.product.pricePerDay, 1500);

    // 7. Conflicting second pending revision is blocked with 409
    const conflictRes = await ownerAgent
      .post(`/api/products/my/${listingId}/revision`)
      .send({ title: 'Another Conflicting Title' });
    assert.equal(conflictRes.status, 409);

    // 8. Admin rejects revision -> old approved version stays public + remarks recorded
    const revRejectRes = await adminAgent
      .patch(`/api/admin/listings/${listingId}/revision/reject`)
      .send({ remarks: 'Price increase is too high for this condition.' });
    assert.equal(revRejectRes.status, 200);
    assert.equal(revRejectRes.body.listing.hasPendingRevision, false);
    assert.equal(revRejectRes.body.listing.pendingRevision.status, 'rejected');

    const pubAfterRevReject = await request(app).get(`/api/products/${listingId}`);
    assert.equal(pubAfterRevReject.status, 200);
    assert.equal(pubAfterRevReject.body.product.title, 'Royal Emerald Zari Silk Lehenga');

    // 9. Owner submits new revision & Admin approves -> new version published atomically
    const rev2Res = await ownerAgent
      .post(`/api/products/my/${listingId}/revision`)
      .send({ title: 'Royal Emerald Zari Silk Lehenga (2026 Edit)', pricePerDay: 1700 });
    assert.equal(rev2Res.status, 200);

    const revApproveRes = await adminAgent.patch(`/api/admin/listings/${listingId}/revision/approve`);
    assert.equal(revApproveRes.status, 200);
    assert.equal(revApproveRes.body.listing.title, 'Royal Emerald Zari Silk Lehenga (2026 Edit)');
    assert.equal(revApproveRes.body.listing.pricePerDay, 1700);

    // 10. Minor availability toggle works without re-approval
    const unavailRes = await ownerAgent
      .patch(`/api/products/my/${listingId}/availability`)
      .send({ available: false });
    assert.equal(unavailRes.status, 200);
    assert.equal(unavailRes.body.listing.listingStatus, 'unavailable');

    const pubWhileUnavail = await request(app).get('/api/products');
    assert.equal(pubWhileUnavail.body.products.length, 0);

    const reactivateRes = await ownerAgent
      .patch(`/api/products/my/${listingId}/availability`)
      .send({ available: true });
    assert.equal(reactivateRes.status, 200);
    assert.equal(reactivateRes.body.listing.listingStatus, 'approved');

    // 11. Archive listing removes it from public marketplace
    const delRes = await ownerAgent.delete(`/api/products/my/${listingId}`);
    assert.equal(delRes.status, 200);
    const pubAfterDel = await request(app).get('/api/products');
    assert.equal(pubAfterDel.body.products.length, 0);
  });
});
