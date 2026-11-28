import { describe, expect, it } from 'vitest';
import { api, bearer, createAdmin, createAward, createUser, nominationPayload } from './helpers.js';

const submit = (token, payload) => api().post('/api/nominations').set(bearer(token)).send(payload);

describe('POST /api/nominations', () => {
  it('creates a pending nomination with a generated ID', async () => {
    const { token } = await createUser();
    const award = await createAward();

    const res = await submit(token, nominationPayload(award._id));

    expect(res.status).toBe(201);
    expect(res.body.data.nominationId).toMatch(/^OCAI26-\d{5}$/);
    expect(res.body.data.status).toBe('pending');
    expect(res.body.data.award.title).toBe(award.title);
  });

  it('issues unique, sequential nomination IDs', async () => {
    const { token } = await createUser();
    const a = await createAward();
    const b = await createAward();

    const first = await submit(token, nominationPayload(a._id));
    const second = await submit(token, nominationPayload(b._id));

    expect(first.body.data.nominationId).toBe('OCAI26-00001');
    expect(second.body.data.nominationId).toBe('OCAI26-00002');
  });

  it('limits a user to two distinct award categories', async () => {
    const { token } = await createUser();
    const awards = await Promise.all([createAward(), createAward(), createAward()]);

    await submit(token, nominationPayload(awards[0]._id));
    await submit(token, nominationPayload(awards[1]._id));
    const third = await submit(token, nominationPayload(awards[2]._id));

    expect(third.status).toBe(422);
    expect(third.body.error.message).toMatch(/maximum of 2/);
  });

  it('prevents a user nominating twice in the same category', async () => {
    const { token } = await createUser();
    const award = await createAward();

    await submit(token, nominationPayload(award._id));
    const again = await submit(token, nominationPayload(award._id));

    expect(again.status).toBe(409);
  });

  it('prevents the same nominee being nominated twice in a category by different users', async () => {
    const one = await createUser();
    const two = await createUser();
    const award = await createAward();
    const nominee = { email: 'same.person@example.com' };

    await submit(one.token, nominationPayload(award._id, { nominee }));
    const dup = await submit(two.token, nominationPayload(award._id, { nominee }));

    expect(dup.status).toBe(409);
    expect(dup.body.error.message).toMatch(/already been nominated/);
  });

  it('requires guardian details for the 8-17 age group', async () => {
    const { token } = await createUser();
    const award = await createAward();

    const res = await submit(token, nominationPayload(award._id, { nominee: { ageGroup: '8-17' } }));

    expect(res.status).toBe(400);
    expect(res.body.error.details[0].field).toBe('guardian');
  });

  it('stores guardian details for minors and drops them for adults', async () => {
    const { token } = await createUser();
    const [a, b] = await Promise.all([createAward(), createAward()]);
    const guardian = { name: 'Suresh Rao', relation: 'Father', mobile: '9876500000' };

    const minor = await submit(token, nominationPayload(a._id, { nominee: { ageGroup: '8-17' }, guardian }));
    const adult = await submit(token, nominationPayload(b._id, { guardian }));

    expect(minor.status).toBe(201);
    expect(minor.body.data.guardian).toMatchObject(guardian);
    expect(adult.status).toBe(201);
    expect(adult.body.data.guardian).toBeUndefined();
  });

  it('rejects inactive awards and ineligible age groups', async () => {
    const { token } = await createUser();
    const inactive = await createAward({ isActive: false });
    const adultsOnly = await createAward({ ageGroups: ['41-60'] });

    const closed = await submit(token, nominationPayload(inactive._id));
    const wrongAge = await submit(token, nominationPayload(adultsOnly._id));

    expect(closed.status).toBe(422);
    expect(wrongAge.status).toBe(422);
    expect(wrongAge.body.error.message).toMatch(/41-60/);
  });

  it('validates contact fields and social URL', async () => {
    const { token } = await createUser();
    const award = await createAward();

    const res = await submit(
      token,
      nominationPayload(award._id, { nominee: { mobile: '12', socialUrl: 'javascript:alert(1)' } }),
    );

    expect(res.status).toBe(400);
    const fields = res.body.error.details.map((d) => d.field);
    expect(fields).toEqual(expect.arrayContaining(['nominee.mobile', 'nominee.socialUrl']));
  });

  it('requires sign in and does not allow admins to nominate', async () => {
    const award = await createAward();
    const { token } = await createAdmin();

    expect((await api().post('/api/nominations').send(nominationPayload(award._id))).status).toBe(401);
    expect((await submit(token, nominationPayload(award._id))).status).toBe(403);
  });
});

describe('GET /api/nominations/me', () => {
  it('returns only the user’s nominations with quota', async () => {
    const me = await createUser();
    const other = await createUser();
    const award = await createAward();

    await submit(me.token, nominationPayload(award._id));
    await submit(other.token, nominationPayload(award._id));

    const res = await api().get('/api/nominations/me').set(bearer(me.token));

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].award.title).toBe(award.title);
    expect(res.body.meta.quota).toMatchObject({ used: 1, limit: 2, remaining: 1 });
  });
});
