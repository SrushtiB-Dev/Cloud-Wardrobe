import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import User from '../src/models/User.js';
import Wishlist from '../src/models/Wishlist.js';
import Cart from '../src/models/Cart.js';
import {
  getCatalogProductById,
  validateRentalDates,
} from '../src/services/productCatalogService.js';

const app = createApp();
const TEST_DB_URI = process.env.TEST_MONGODB_URI || 'mongodb://localhost:27017/cloud-wardrobe-test-shop';

let dbAvailable = false;

describe('Cloud-Wardrobe Wishlist & Cart — Auth & Date Validation', () => {
  it('GET /api/wishlist blocks unauthenticated requests', async () => {
    const res = await request(app).get('/api/wishlist');
    assert.equal(res.status, 401);
  });

  it('POST /api/wishlist blocks unauthenticated requests', async () => {
    const res = await request(app).post('/api/wishlist').send({ productId: 'cw-101' });
    assert.equal(res.status, 401);
  });

  it('GET /api/cart blocks unauthenticated requests', async () => {
    const res = await request(app).get('/api/cart');
    assert.equal(res.status, 401);
  });

  it('POST /api/cart blocks unauthenticated requests', async () => {
    const res = await request(app).post('/api/cart').send({
      productId: 'cw-101',
      startDate: '2026-12-20',
      endDate: '2026-12-22',
    });
    assert.equal(res.status, 401);
  });

  it('validateRentalDates rejects unavailable product cw-104', () => {
    const product = getCatalogProductById('cw-104');
    const result = validateRentalDates(product, '2026-12-20', '2026-12-22');
    assert.equal(result.valid, false);
    assert.match(result.message, /unavailable/i);
  });

  it('validateRentalDates rejects overlapping booked dates on cw-101', () => {
    const product = getCatalogProductById('cw-101');
    const result = validateRentalDates(product, '2026-12-25', '2026-12-26');
    assert.equal(result.valid, false);
    assert.match(result.message, /overlap/i);
  });

  it('validateRentalDates rejects endDate earlier than startDate', () => {
    const product = getCatalogProductById('cw-103');
    const result = validateRentalDates(product, '2026-12-22', '2026-12-20');
    assert.equal(result.valid, false);
  });

  it('validateRentalDates accepts valid available dates and computes duration', () => {
    const product = getCatalogProductById('cw-103');
    const result = validateRentalDates(product, '2026-12-20', '2026-12-22');
    assert.equal(result.valid, true);
    assert.equal(result.days, 3);
  });
});

describe('Cloud-Wardrobe Wishlist & Cart — MongoDB Ownership & Persistence', () => {
  before(async () => {
    try {
      await mongoose.connect(TEST_DB_URI, { serverSelectionTimeoutMS: 2000 });
      await Promise.all([User.deleteMany({}), Wishlist.deleteMany({}), Cart.deleteMany({})]);
      dbAvailable = true;
    } catch {
      dbAvailable = false;
    }
  });

  after(async () => {
    if (dbAvailable) {
      await Promise.all([User.deleteMany({}), Wishlist.deleteMany({}), Cart.deleteMany({})]);
      await mongoose.disconnect();
    }
  });

  it('enforces customer ownership, prevents duplicate wishlist items, and validates cart updates', async (t) => {
    if (!dbAvailable) {
      t.skip('MongoDB is not running locally; skipping DB-backed wishlist/cart test.');
      return;
    }

    const customerA = request.agent(app);
    const customerB = request.agent(app);

    await customerA.post('/api/auth/register').send({
      name: 'Customer A',
      email: 'cust-a@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    });

    await customerB.post('/api/auth/register').send({
      name: 'Customer B',
      email: 'cust-b@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    });

    // Wishlist add + duplicate prevention
    const w1 = await customerA.post('/api/wishlist').send({ productId: 'cw-101' });
    assert.equal(w1.status, 200);
    assert.equal(w1.body.count, 1);

    const wDup = await customerA.post('/api/wishlist').send({ productId: 'cw-101' });
    assert.equal(wDup.status, 200);
    assert.equal(wDup.body.count, 1);

    // Ownership isolation: Customer B's wishlist is empty
    const wB = await customerB.get('/api/wishlist');
    assert.equal(wB.status, 200);
    assert.equal(wB.body.count, 0);

    // Cart add + pricing breakdown + date update + remove
    const c1 = await customerA.post('/api/cart').send({
      productId: 'cw-103',
      startDate: '2026-12-20',
      endDate: '2026-12-22',
    });
    assert.equal(c1.status, 200);
    assert.equal(c1.body.count, 1);
    assert.equal(c1.body.items[0].days, 3);
    assert.equal(c1.body.summary.isConfirmedBooking, false);

    const cPatch = await customerA.patch('/api/cart/cw-103').send({
      startDate: '2026-12-21',
      endDate: '2026-12-22',
    });
    assert.equal(cPatch.status, 200);
    assert.equal(cPatch.body.items[0].days, 2);

    const cDel = await customerA.delete('/api/cart/cw-103');
    assert.equal(cDel.status, 200);
    assert.equal(cDel.body.count, 0);
  });
});
