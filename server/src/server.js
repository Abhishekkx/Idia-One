import app from './app.js';
import { env, isProduction } from './config/env.js';
import { connectDB } from './config/db.js';

const startMemoryDatabase = async () => {
  const { MongoMemoryServer } = await import('mongodb-memory-server-core');
  const { seed } = await import('./seed/index.js');
  const mongo = await MongoMemoryServer.create();
  await connectDB(mongo.getUri('ocai-awards'));
  await seed();
  console.warn('MONGODB_URI is empty: using a temporary in-memory database with sample data.');
  console.warn(`Sign in as ${env.admin.email} / ${env.admin.password} or riya@example.com / User@2026.`);
  console.warn('Data is lost when the server stops. Set MONGODB_URI in server/.env to use MongoDB Atlas.');
};

const start = async () => {
  if (env.mongoUri) await connectDB();
  else if (!isProduction) await startMemoryDatabase();
  else throw new Error('MONGODB_URI is not configured');

  app.listen(env.port, () => {
    console.log(`OCAI Awards API running on http://localhost:${env.port}`);
  });
};

start().catch((error) => {
  console.error('Failed to start server:', error.message);
  process.exit(1);
});
