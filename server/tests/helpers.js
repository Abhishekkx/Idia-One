import request from 'supertest';
import app from '../src/app.js';
import { User } from '../src/models/User.js';
import { Award } from '../src/models/Award.js';
import { signToken } from '../src/middleware/auth.js';

export const api = () => request(app);

let counter = 0;

export const createUser = async (overrides = {}) => {
  counter += 1;
  const user = await User.create({
    name: `Test User ${counter}`,
    email: `user${counter}@example.com`,
    password: 'Passw0rd!',
    ...overrides,
  });
  return { user, token: signToken(user) };
};

export const createAdmin = () => createUser({ role: 'admin', name: 'Admin' });

export const createAward = (overrides = {}) => {
  counter += 1;
  return Award.create({
    title: `Award ${counter}`,
    track: 'Innovation',
    description: 'A category used in automated tests for the nomination flow.',
    eligibility: ['Must be a test fixture'],
    ageGroups: ['8-17', '18-25', '26-40'],
    ...overrides,
  });
};

export const nominationPayload = (awardId, overrides = {}) => ({
  awardId: awardId.toString(),
  nominationType: 'other',
  nominee: {
    name: 'Ananya Rao',
    email: `nominee${++counter}@example.com`,
    mobile: '9876543210',
    ageGroup: '18-25',
    socialUrl: 'https://www.linkedin.com/in/ananya-demo',
    bio: 'Ananya runs a weekend coding club for girls in her town and has mentored more than sixty students.',
    ...overrides.nominee,
  },
  ...(overrides.guardian && { guardian: overrides.guardian }),
});

export const bearer = (token) => ({ Authorization: `Bearer ${token}` });
