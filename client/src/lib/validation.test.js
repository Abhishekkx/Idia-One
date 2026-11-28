import { describe, expect, it } from 'vitest';
import {
  buildNominationPayload,
  fieldErrorsFromApi,
  isHttpUrl,
  isMobile,
  validateNomination,
  validateRegister,
} from './validation.js';

const nominee = {
  name: 'Ananya Rao',
  email: 'ananya@example.com',
  mobile: '98765 43210',
  ageGroup: '18-25',
  socialUrl: 'https://linkedin.com/in/ananya',
  bio: 'Ananya runs a weekend coding club for girls in her town and has mentored many students.',
};
const guardian = { name: '', relation: '', mobile: '', email: '' };

describe('field helpers', () => {
  it('accepts formatted mobile numbers and rejects short ones', () => {
    expect(isMobile('98765 43210')).toBe(true);
    expect(isMobile('+91-98765-43210')).toBe(true);
    expect(isMobile('12345')).toBe(false);
  });

  it('only accepts http and https URLs', () => {
    expect(isHttpUrl('https://instagram.com/user')).toBe(true);
    expect(isHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isHttpUrl('instagram.com/user')).toBe(false);
  });
});

describe('validateRegister', () => {
  it('flags weak passwords and mismatched confirmation', () => {
    const errors = validateRegister({ name: 'Neha', email: 'neha@example.com', phone: '', password: 'password', confirm: 'x' });
    expect(errors.password).toMatch(/letter and one number/);
    expect(errors.confirm).toBeDefined();
    expect(errors.phone).toBeUndefined();
  });
});

describe('validateNomination', () => {
  it('passes a complete adult nomination', () => {
    expect(validateNomination({ awardId: 'a1', nominee, guardian })).toEqual({});
  });

  it('requires guardian details for the 8-17 age group', () => {
    const errors = validateNomination({ awardId: 'a1', nominee: { ...nominee, ageGroup: '8-17' }, guardian });
    expect(Object.keys(errors)).toEqual(['guardian.name', 'guardian.relation', 'guardian.mobile']);
  });

  it('enforces the minimum introduction length', () => {
    const errors = validateNomination({ awardId: 'a1', nominee: { ...nominee, bio: 'Too short' }, guardian });
    expect(errors['nominee.bio']).toMatch(/at least 50/);
  });
});

describe('buildNominationPayload', () => {
  it('normalises the mobile number and omits guardian for adults', () => {
    const payload = buildNominationPayload({ awardId: 'a1', nominationType: 'self', nominee, guardian });
    expect(payload.nominee.mobile).toBe('9876543210');
    expect(payload.guardian).toBeUndefined();
  });

  it('includes guardian for minors and drops an empty guardian email', () => {
    const payload = buildNominationPayload({
      awardId: 'a1',
      nominationType: 'other',
      nominee: { ...nominee, ageGroup: '8-17' },
      guardian: { name: 'Suresh', relation: 'Father', mobile: '98765-00000', email: ' ' },
    });
    expect(payload.guardian).toEqual({ name: 'Suresh', relation: 'Father', mobile: '9876500000' });
  });
});

describe('fieldErrorsFromApi', () => {
  it('maps server details to the first message per field', () => {
    expect(
      fieldErrorsFromApi([
        { field: 'nominee.email', message: 'Bad email' },
        { field: 'nominee.email', message: 'Second' },
      ]),
    ).toEqual({ 'nominee.email': 'Bad email' });
  });
});
