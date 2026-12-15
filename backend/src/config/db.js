import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDB(uri = env.mongodbUri) {
  if (!uri) {
    throw new Error('MONGODB_URI is not configured.');
  }
  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(uri);
  return conn;
}
