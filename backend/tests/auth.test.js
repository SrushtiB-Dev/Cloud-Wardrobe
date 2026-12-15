import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import User from '../src/models/User.js';

const app = createApp();
const TEST_DB_URI = process.env.TEST_MONGODB_URI || 'mongodb://localhost:27017/cloud-wardrobe-test-auth';

let dbAvailable = false;

describe('Cloud-Wardrobe Auth API — Validation & Security', () => {
  it('GET /api/health returns 200 OK', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.service, 'cloud-wardrobe-api');
  });

  it('POST /api/auth/register rejects mismatched confirmPassword', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test Customer',
      email: 'mismatch@example.com',
      password: 'Password123',
      confirmPassword: 'DifferentPassword123',
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.match(res.body.message, /do not match/i);
  });

  it('POST /api/auth/register rejects short password', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test Customer',
      email: 'short@example.com',
      password: '123',
      confirmPassword: '123',
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });

  it('POST /api/auth/login rejects invalid email format', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'not-an-email',
      password: 'Password123',
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });

  it('GET /api/auth/me blocks unauthenticated requests', async () => {
    const res = await request(app).get('/api/auth/me');
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  it('PATCH /api/users/profile blocks unauthenticated requests', async () => {
    const res = await request(app).patch('/api/users/profile').send({ name: 'Hacker' });
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  it('POST /api/auth/reset-password rejects mismatched passwords', async () => {
    const res = await request(app).post('/api/auth/reset-password').send({
      token: 'some-token',
      password: 'Password123',
      confirmPassword: 'OtherPassword123',
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });
});

describe('Cloud-Wardrobe Auth API — MongoDB Integration', () => {
  before(async () => {
    try {
      await mongoose.connect(TEST_DB_URI, { serverSelectionTimeoutMS: 2000 });
      await User.deleteMany({});
      dbAvailable = true;
    } catch {
      dbAvailable = false;
    }
  });

  after(async () => {
    if (dbAvailable) {
      await User.deleteMany({});
      await mongoose.disconnect();
    }
  });

  it('registers, authenticates via HTTP-only cookie, updates profile, resets password, and logs out', async (t) => {
    if (!dbAvailable) {
      t.skip('MongoDB is not running locally; skipping DB-backed integration test.');
      return;
    }

    const agent = request.agent(app);

    // 1. Register (even if role='admin' is injected, backend forces 'customer')
    const regRes = await agent.post('/api/auth/register').send({
      name: 'Ananya Sharma',
      email: 'ananya@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
      role: 'admin',
    });
    assert.equal(regRes.status, 201);
    assert.equal(regRes.body.user.role, 'customer');
    assert.equal(regRes.body.user.password, undefined);
    assert.ok(regRes.headers['set-cookie']?.some((c) => c.includes('HttpOnly')));

    // 2. Get current user via cookie
    const meRes = await agent.get('/api/auth/me');
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.user.email, 'ananya@example.com');

    // 3. Update profile
    const profRes = await agent.patch('/api/users/profile').send({
      phone: '+91 9876543210',
      address: { city: 'Mumbai', state: 'Maharashtra' },
    });
    assert.equal(profRes.status, 200);
    assert.equal(profRes.body.user.phone, '+91 9876543210');
    assert.equal(profRes.body.user.address.city, 'Mumbai');

    // 4. Logout clears cookie and blocks /me
    const logoutRes = await agent.post('/api/auth/logout');
    assert.equal(logoutRes.status, 200);

    const meAfterLogout = await agent.get('/api/auth/me');
    assert.equal(meAfterLogout.status, 401);

    // 5. Login again
    const loginRes = await agent.post('/api/auth/login').send({
      email: 'ananya@example.com',
      password: 'Password123',
    });
    assert.equal(loginRes.status, 200);

    // 6. Change password
    const changeRes = await agent.patch('/api/auth/change-password').send({
      currentPassword: 'Password123',
      newPassword: 'NewPassword123',
      confirmNewPassword: 'NewPassword123',
    });
    assert.equal(changeRes.status, 200);

    // 7. Forgot & Reset password token flow
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    await User.updateOne(
      { email: 'ananya@example.com' },
      {
        passwordResetTokenHash: tokenHash,
        passwordResetExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
      }
    );

    const resetRes = await agent.post('/api/auth/reset-password').send({
      token: rawToken,
      password: 'ResetPassword123',
      confirmPassword: 'ResetPassword123',
    });
    assert.equal(resetRes.status, 200);
  });
});
