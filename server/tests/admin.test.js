import { describe, expect, it } from 'vitest';
import { api, bearer, createAdmin, createAward, createUser, nominationPayload } from './helpers.js';

const seedNominations = async (count) => {
  const award = await createAward();
  const results = [];
  for (let i = 0; i < count; i += 1) {
    const { token } = await createUser();
    const res = await api()
      .post('/api/nominations')
      .set(bearer(token))
      .send(nominationPayload(award._id, { nominee: { name: `Nominee ${i}` } }));
    results.push(res.body.data);
  }
  return { award, nominations: results };
};

describe('Admin dashboard', () => {
  it('reports users and nomination counts by status', async () => {
    const { token } = await createAdmin();
    const { nominations } = await seedNominations(3);

    await api()
      .patch(`/api/admin/nominations/${nominations[0]._id}/status`)
      .set(bearer(token))
      .send({ status: 'accepted' });

    const res = await api().get('/api/admin/dashboard').set(bearer(token));

    expect(res.status).toBe(200);
    expect(res.body.data.stats).toMatchObject({
      totalUsers: 3,
      totalNominations: 3,
      pending: 2,
      accepted: 1,
      rejected: 0,
    });
    expect(res.body.data.recent).toHaveLength(3);
  });
});

describe('Admin nomination management', () => {
  it('searches, filters and paginates nominations', async () => {
    const { token } = await createAdmin();
    await seedNominations(5);

    const page = await api().get('/api/admin/nominations?limit=2&page=3').set(bearer(token));
    const search = await api().get('/api/admin/nominations?q=Nominee 4').set(bearer(token));
    const pending = await api().get('/api/admin/nominations?status=accepted').set(bearer(token));

    expect(page.body.data).toHaveLength(1);
    expect(page.body.meta).toMatchObject({ total: 5, totalPages: 3 });
    expect(search.body.data).toHaveLength(1);
    expect(pending.body.data).toHaveLength(0);
  });

  it('accepts and rejects with remarks and records the reviewer', async () => {
    const { user: admin, token } = await createAdmin();
    const { nominations } = await seedNominations(1);
    const id = nominations[0]._id;

    const noRemark = await api()
      .patch(`/api/admin/nominations/${id}/status`)
      .set(bearer(token))
      .send({ status: 'rejected' });
    expect(noRemark.status).toBe(400);

    const res = await api()
      .patch(`/api/admin/nominations/${id}/status`)
      .set(bearer(token))
      .send({ status: 'rejected', remarks: 'Missing supporting links' });

    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ status: 'rejected', remarks: 'Missing supporting links' });
    expect(res.body.data.reviewedBy.name).toBe(admin.name);

    const detail = await api().get(`/api/admin/nominations/${id}`).set(bearer(token));
    expect(detail.body.data.user.email).toBeTypeOf('string');
  });

  it('returns 404 for an unknown nomination and 400 for a bad id', async () => {
    const { token } = await createAdmin();

    expect((await api().get('/api/admin/nominations/64b000000000000000000000').set(bearer(token))).status).toBe(404);
    expect((await api().get('/api/admin/nominations/abc').set(bearer(token))).status).toBe(400);
  });
});

describe('Admin user management', () => {
  it('lists users with nomination counts and shows user detail', async () => {
    const { token } = await createAdmin();
    const { user, token: userToken } = await createUser({ name: 'Findable Person' });
    const award = await createAward();
    await api().post('/api/nominations').set(bearer(userToken)).send(nominationPayload(award._id));

    const list = await api().get('/api/admin/users?q=findable').set(bearer(token));
    expect(list.body.data).toHaveLength(1);
    expect(list.body.data[0]).toMatchObject({ name: 'Findable Person', nominationCount: 1 });
    expect(list.body.data[0].password).toBeUndefined();

    const detail = await api().get(`/api/admin/users/${user._id}`).set(bearer(token));
    expect(detail.body.data.user.email).toBe(user.email);
    expect(detail.body.data.nominations).toHaveLength(1);
  });
});

describe('Unknown routes', () => {
  it('return a structured 404', async () => {
    const res = await api().get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({ success: false, error: { message: expect.any(String) } });
  });
});
