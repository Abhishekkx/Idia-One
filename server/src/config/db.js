import mongoose from 'mongoose';
import { env } from './env.js';

let pending = null;

export const connectDB = async (uri = env.mongoUri) => {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (!uri) throw new Error('MONGODB_URI is not configured');

  if (!pending) {
    pending = mongoose
      .connect(uri, { serverSelectionTimeoutMS: 8000 })
      .then((instance) => instance.connection)
      .catch((error) => {
        pending = null;
        throw error;
      });
  }

  return pending;
};

export const disconnectDB = async () => {
  pending = null;
  await mongoose.disconnect();
};
