import { describe, expect, it } from 'vitest';
import { api, bearer, createAdmin, createAward, createUser } from './helpers.js';

describe('GET /api/awards', () => {
  it('lists only active awards with pagination meta', async () => {
    await createAward({ title: 'Active One' });
    await createAward({ title: 'Hidden One', isActive: false });

    const res = await api().get('/api/awards');

    expect(res.status).toBe(200);
    expect(res.body.data.map((a) => a.title)).toEqual(['Active One']);
    expect(res.body.meta).toMatchObject({ page: 1, total: 1, totalPages: 1 });
  });

  it('filters by search text, track and age group', async () => {
    await createAward({ title: 'Green Champion', track: 'Innovation', ageGroups: ['8-17'] });
    await createAward({ title: 'Startup Founder', track: 'Enterprise', ageGroups: ['26-40'] });

    const search = await api().get('/api/awards?q=green');
    const track = await api().get('/api/awards?track=Enterprise');
    const age = await api().get('/api/awards?ageGroup=8-17');

    expect(search.body.data.map((a) => a.title)).toEqual(['Green Champion']);
    expect(track.body.data.map((a) => a.title)).toEqual(['Startup Founder']);
    expect(age.body.data.map((a) => a.title)).toEqual(['Green Champion']);
  });

  it('paginates on the server', async () => {
    for (let i = 0; i < 5; i += 1) await createAward();
    const res = await api().get('/api/awards?page=2&limit=2');

    expect(res.body.data).toHaveLength(2);
    expect(res.body.meta).toMatchObject({ page: 2, limit: 2, total: 5, totalPages: 3 });
  });
});

describe('Admin award management', () => {
  const body = {
    title: 'Community Hero',
    track: 'Social Impact',
    description: 'For people who quietly hold their neighbourhood together.',
    eligibility: ['Active in the community for a year'],
    ageGroups: ['18-25', '18-25', '26-40'],
  };

  it('lets an admin create an award with a generated slug', async () => {
    const { token } = await createAdmin();
    const res = await api().post('/api/admin/awards').set(bearer(token)).send(body);

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ slug: 'community-hero', isActive: true, ageGroups: ['18-25', '26-40'] });
  });

  it('lets an admin edit details and deactivate a category', async () => {
    const { token } = await createAdmin();
    const award = await createAward();

    const res = await api()
      .patch(`/api/admin/awards/${award._id}`)
      .set(bearer(token))
      .send({ eligibility: ['Updated rule one', 'Updated rule two'], isActive: false });

    expect(res.status).toBe(200);
    expect(res.body.data.eligibility).toHaveLength(2);
    expect(res.body.data.isActive).toBe(false);
  });

  it('rejects duplicate titles', async () => {
    const { token } = await createAdmin();
    await api().post('/api/admin/awards').set(bearer(token)).send(body);
    const res = await api().post('/api/admin/awards').set(bearer(token)).send(body);

    expect(res.status).toBe(409);
  });

  it('blocks regular users from admin routes', async () => {
    const { token } = await createUser();
    const res = await api().post('/api/admin/awards').set(bearer(token)).send(body);

    expect(res.status).toBe(403);
  });
});
