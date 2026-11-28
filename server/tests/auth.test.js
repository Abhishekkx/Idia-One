import { describe, expect, it } from 'vitest';
import { api, bearer, createUser } from './helpers.js';

const valid = { name: 'Neha Shah', email: 'Neha@Example.com', password: 'Secure123', phone: '98765 43210' };

describe('POST /api/auth/register', () => {
  it('creates an account, hashes the password and returns a token', async () => {
    const res = await api().post('/api/auth/register').send(valid);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTypeOf('string');
    expect(res.body.data.user).toMatchObject({ email: 'neha@example.com', role: 'user', phone: '9876543210' });
    expect(res.body.data.user.password).toBeUndefined();
  });

  it('rejects a duplicate email', async () => {
    await api().post('/api/auth/register').send(valid);
    const res = await api().post('/api/auth/register').send(valid);

    expect(res.status).toBe(409);
    expect(res.body.error.message).toMatch(/already exists/);
  });

  it('returns field level errors for invalid input', async () => {
    const res = await api().post('/api/auth/register').send({ name: 'A', email: 'bad', password: 'short' });

    expect(res.status).toBe(400);
    const fields = res.body.error.details.map((d) => d.field);
    expect(fields).toEqual(expect.arrayContaining(['name', 'email', 'password']));
  });

  it('ignores attempts to self-assign the admin role', async () => {
    const res = await api().post('/api/auth/register').send({ ...valid, role: 'admin' });
    expect(res.body.data.user.role).toBe('user');
  });
});

describe('POST /api/auth/login', () => {
  it('signs in with correct credentials', async () => {
    await api().post('/api/auth/register').send(valid);
    const res = await api().post('/api/auth/login').send({ email: valid.email, password: valid.password });

    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeTypeOf('string');
  });

  it('rejects a wrong password with a generic message', async () => {
    await api().post('/api/auth/register').send(valid);
    const res = await api().post('/api/auth/login').send({ email: valid.email, password: 'Wrong1234' });

    expect(res.status).toBe(401);
    expect(res.body.error.message).toBe('Email or password is incorrect');
  });
});

describe('GET /api/auth/me', () => {
  it('returns the signed in user', async () => {
    const { user, token } = await createUser();
    const res = await api().get('/api/auth/me').set(bearer(token));

    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe(user.email);
  });

  it('requires a valid token', async () => {
    expect((await api().get('/api/auth/me')).status).toBe(401);
    expect((await api().get('/api/auth/me').set(bearer('not-a-token'))).status).toBe(401);
  });
});
