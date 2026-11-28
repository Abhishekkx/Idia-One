import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Award } from '../models/Award.js';
import { Nomination } from '../models/Nomination.js';
import { Counter } from '../models/Counter.js';
import { generateNominationId } from '../services/nomination.service.js';
import { ROLES } from '../utils/constants.js';
import * as data from './data.js';

export const seed = async () => {
  await Promise.all([
    User.deleteMany({}),
    Award.deleteMany({}),
    Nomination.deleteMany({}),
    Counter.deleteMany({}),
  ]);
  await Promise.all([User.syncIndexes(), Award.syncIndexes(), Nomination.syncIndexes()]);

  const admin = await User.create({ ...env.admin, role: ROLES.ADMIN });
  const users = await Promise.all(data.users.map((u) => User.create(u)));
  const awards = await Award.create(data.awards);

  const userByEmail = new Map(users.map((u) => [u.email, u]));
  const awardByTitle = new Map(awards.map((a) => [a.title, a]));

  for (const item of data.nominations) {
    const reviewed = item.status !== 'pending';
    await Nomination.create({
      ...item,
      nominationId: await generateNominationId(),
      user: userByEmail.get(item.user)._id,
      award: awardByTitle.get(item.award)._id,
      reviewedBy: reviewed ? admin._id : undefined,
      reviewedAt: reviewed ? new Date() : undefined,
    });
  }

  return { admin, users, awards };
};

const isDirectRun = process.argv[1]?.replace(/\\/g, '/').endsWith('seed/index.js');

if (isDirectRun) {
  connectDB()
    .then(seed)
    .then(({ users, awards }) => {
      console.log(`Seeded ${awards.length} awards, ${users.length} users and 1 admin`);
      console.log(`Admin login: ${env.admin.email} / ${env.admin.password}`);
      console.log(`User login:  ${data.users[0].email} / ${data.users[0].password}`);
    })
    .catch((error) => {
      console.error('Seeding failed:', error.message);
      process.exitCode = 1;
    })
    .finally(() => mongoose.connection.readyState && disconnectDB());
}
