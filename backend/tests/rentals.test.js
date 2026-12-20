import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import User, { USER_ROLES } from '../src/models/User.js';
import Product from '../src/models/Product.js';
import Rental from '../src/models/Rental.js';
import Notification from '../src/models/Notification.js';
import {
  parseAndValidateRentalDates,
  calculateRentalPricingSnapshot,
} from '../src/services/rentalService.js';

const app = createApp();
const TEST_DB_URI = process.env.TEST_MONGODB_URI || 'mongodb://localhost:27017/cloud-wardrobe-test-rentals';

let dbAvailable = false;

function futureDateStr(daysAhead) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + daysAhead);
  return d.toISOString().split('T')[0];
}

describe('Cloud-Wardrobe Rentals — Auth, Date Validation & Pricing Snapshot', () => {
  it('POST /api/rentals blocks unauthenticated requests', async () => {
    const res = await request(app).post('/api/rentals').send({
      productId: new mongoose.Types.ObjectId().toString(),
      startDate: futureDateStr(5),
      endDate: futureDateStr(7),
    });
    assert.equal(res.status, 401);
  });

  it('GET /api/rentals/my and /api/notifications block unauthenticated requests', async () => {
    const r1 = await request(app).get('/api/rentals/my');
    const r2 = await request(app).get('/api/notifications');
    assert.equal(r1.status, 401);
    assert.equal(r2.status, 401);
  });

  it('parseAndValidateRentalDates rejects past dates and inverted ranges', () => {
    const past = parseAndValidateRentalDates('2020-01-01', '2020-01-03');
    assert.equal(past.valid, false);
    assert.match(past.message, /past/i);

    const inverted = parseAndValidateRentalDates(futureDateStr(10), futureDateStr(8));
    assert.equal(inverted.valid, false);

    const tooLong = parseAndValidateRentalDates(futureDateStr(2), futureDateStr(40));
    assert.equal(tooLong.valid, false);

    const valid = parseAndValidateRentalDates(futureDateStr(5), futureDateStr(7));
    assert.equal(valid.valid, true);
    assert.equal(valid.durationDays, 3);
  });

  it('calculateRentalPricingSnapshot keeps rental, deposit, and delivery separate', () => {
    const snap = calculateRentalPricingSnapshot(
      { pricePerDay: 1000, securityDeposit: 2500, deliveryCharge: 120 },
      3
    );
    assert.equal(snap.rentalChargesSnapshot, 3000);
    assert.equal(snap.securityDepositSnapshot, 2500);
    assert.equal(snap.deliveryChargeSnapshot, 120);
    assert.equal(snap.totalEstimatedPayableSnapshot, 5620);
  });
});

describe('Cloud-Wardrobe Rentals — Lifecycle, Concurrency & Ownership', () => {
  before(async () => {
    try {
      await mongoose.connect(TEST_DB_URI, { serverSelectionTimeoutMS: 2000 });
      await Promise.all([
        User.deleteMany({}),
        Product.deleteMany({}),
        Rental.deleteMany({}),
        Notification.deleteMany({}),
      ]);
      dbAvailable = true;
    } catch {
      dbAvailable = false;
    }
  });

  after(async () => {
    if (dbAvailable) {
      await Promise.all([
        User.deleteMany({}),
        Product.deleteMany({}),
        Rental.deleteMany({}),
        Notification.deleteMany({}),
      ]);
      await mongoose.disconnect();
    }
  });

  it('enforces self-rental block, financial snapshots, concurrent accept protection, cancellation & date release', async (t) => {
    if (!dbAvailable) {
      t.skip('MongoDB is not running locally; skipping DB-backed rental tests.');
      return;
    }

    const ownerAgent = request.agent(app);
    const renter1Agent = request.agent(app);
    const renter2Agent = request.agent(app);
    const adminAgent = request.agent(app);

    await ownerAgent.post('/api/auth/register').send({
      name: 'Outfit Owner',
      email: 'rental-owner@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    });

    await renter1Agent.post('/api/auth/register').send({
      name: 'Renter One',
      email: 'renter1@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    });

    await renter2Agent.post('/api/auth/register').send({
      name: 'Renter Two',
      email: 'renter2@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    });

    await User.create({
      name: 'Admin User',
      email: 'rental-admin@example.com',
      password: 'AdminPassword123',
      role: USER_ROLES.ADMIN,
    });
    await adminAgent.post('/api/auth/login').send({
      email: 'rental-admin@example.com',
      password: 'AdminPassword123',
      portal: 'admin',
    });

    // Owner creates & Admin approves product
    const prodRes = await ownerAgent.post('/api/products').send({
      title: 'Ivory Bridal Sherwani Set',
      categorySlug: 'occasion-wear',
      gender: 'Men',
      brand: 'Royale',
      size: 'L',
      condition: 'Mint',
      occasionSlug: 'wedding',
      description: 'Hand-embroidered ivory sherwani with churidar and matching stole.',
      pricePerDay: 2000,
      securityDeposit: 4000,
      deliveryCharge: 150,
      images: [{ url: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=800', publicId: '' }],
    });
    const productId = prodRes.body.listing._id;
    await adminAgent.patch(`/api/admin/listings/${productId}/approve`);

    const start1 = futureDateStr(10);
    const end1 = futureDateStr(12); // 3 days

    // 1. Self-rental blocked
    const selfRes = await ownerAgent.post('/api/rentals').send({
      productId,
      startDate: start1,
      endDate: end1,
    });
    assert.equal(selfRes.status, 400);

    // 2. Renter 1 & Renter 2 both submit overlapping pending requests
    const r1Create = await renter1Agent.post('/api/rentals').send({
      productId,
      startDate: start1,
      endDate: end1,
      renterNote: 'Need for cousin wedding',
    });
    assert.equal(r1Create.status, 201);
    assert.equal(r1Create.body.rental.status, 'pending');
    assert.equal(r1Create.body.rental.rentalChargesSnapshot, 6000);
    assert.equal(r1Create.body.rental.totalEstimatedPayableSnapshot, 10150);

    const r2Create = await renter2Agent.post('/api/rentals').send({
      productId,
      startDate: futureDateStr(11),
      endDate: futureDateStr(13),
    });
    assert.equal(r2Create.status, 201);

    const rental1Id = r1Create.body.rental._id;
    const rental2Id = r2Create.body.rental._id;

    // 3. Renter cannot accept own request (owner-only)
    const renterAcceptAttempt = await renter1Agent.patch(`/api/rentals/${rental1Id}/accept`);
    assert.equal(renterAcceptAttempt.status, 403);

    // 4. Concurrent accept attempts on overlapping requests -> exactly 1 succeeds, 1 gets 409
    const [acc1, acc2] = await Promise.all([
      ownerAgent.patch(`/api/rentals/${rental1Id}/accept`),
      ownerAgent.patch(`/api/rentals/${rental2Id}/accept`),
    ]);
    const statuses = [acc1.status, acc2.status].sort();
    assert.deepEqual(statuses, [200, 409]);

    const acceptedId = acc1.status === 200 ? rental1Id : rental2Id;
    const acceptedRenterAgent = acc1.status === 200 ? renter1Agent : renter2Agent;
    const otherRenterAgent = acc1.status === 200 ? renter2Agent : renter1Agent;

    // 5. Financial snapshot remains unchanged even if product price updates
    await Product.updateOne({ _id: productId }, { $set: { pricePerDay: 9999 } });
    const detailRes = await acceptedRenterAgent.get(`/api/rentals/${acceptedId}`);
    assert.equal(detailRes.body.rental.pricePerDaySnapshot, 2000);

    // 6. Other renter cannot cancel someone else's rental
    const unauthCancel = await otherRenterAgent.patch(`/api/rentals/${acceptedId}/cancel`);
    assert.equal(unauthCancel.status, 403);

    // 7. Renter cancels accepted (pre-payment) request -> dates released
    const cancelRes = await acceptedRenterAgent
      .patch(`/api/rentals/${acceptedId}/cancel`)
      .send({ reason: 'Event postponed' });
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.body.rental.status, 'cancelled');

    const availAfterCancel = await request(app).get(
      `/api/rentals/availability/${productId}?startDate=${start1}&endDate=${end1}`
    );
    assert.equal(availAfterCancel.status, 200);
    assert.equal(availAfterCancel.body.available, true);

    // 8. Owner received notifications
    const notifRes = await ownerAgent.get('/api/notifications');
    assert.equal(notifRes.status, 200);
    assert.ok(notifRes.body.notifications.length >= 2);
  });
});
