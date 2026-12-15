import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User, { USER_ROLES } from '../models/User.js';

dotenv.config();

async function seedAdmin() {
  const name = process.env.ADMIN_SEED_NAME || 'Cloud Wardrobe Admin';
  const email = (process.env.ADMIN_SEED_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_SEED_PASSWORD || '';

  if (!email || !password || password === 'replace_with_strong_admin_password') {
    console.error(
      'Refusing to seed admin: set valid ADMIN_SEED_EMAIL and ADMIN_SEED_PASSWORD in backend/.env.'
    );
    process.exit(1);
  }

  if (password.length < 8) {
    console.error('ADMIN_SEED_PASSWORD must be at least 8 characters long.');
    process.exit(1);
  }

  await connectDB();

  const existing = await User.findOne({ email });
  if (existing) {
    if (existing.role !== USER_ROLES.ADMIN) {
      console.error(`User ${email} already exists with role "${existing.role}". Aborting.`);
      await mongoose.disconnect();
      process.exit(1);
    }
    console.log(`Admin account already exists for ${email}.`);
    await mongoose.disconnect();
    return;
  }

  await User.create({
    name,
    email,
    password,
    role: USER_ROLES.ADMIN,
  });

  console.log(`Admin account created for ${email}.`);
  await mongoose.disconnect();
}

seedAdmin().catch(async (err) => {
  console.error('Failed to seed admin:', err.message);
  await mongoose.disconnect();
  process.exit(1);
});
