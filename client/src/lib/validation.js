import { MINOR_AGE_GROUP } from './constants.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MOBILE = /^\+?\d{10,15}$/;
const URL_PATTERN = /^https?:\/\/[^\s.]+\.[^\s]{2,}/i;

const clean = (value = '') => value.toString().trim();
const digits = (value = '') => clean(value).replace(/[\s-]/g, '');

export const isEmail = (value) => EMAIL.test(clean(value));
export const isMobile = (value) => MOBILE.test(digits(value));
export const isHttpUrl = (value) => URL_PATTERN.test(clean(value));

export const validateRegister = ({ name, email, phone, password, confirm }) => {
  const errors = {};
  if (clean(name).length < 2) errors.name = 'Enter your full name';
  if (!isEmail(email)) errors.email = 'Enter a valid email address';
  if (clean(phone) && !isMobile(phone)) errors.phone = 'Enter a 10 to 15 digit mobile number';
  if (!password || password.length < 8) errors.password = 'Use at least 8 characters';
  else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    errors.password = 'Include at least one letter and one number';
  }
  if (confirm !== password) errors.confirm = 'Passwords do not match';
  return errors;
};

export const validateLogin = ({ email, password }) => {
  const errors = {};
  if (!isEmail(email)) errors.email = 'Enter a valid email address';
  if (!password) errors.password = 'Enter your password';
  return errors;
};

export const BIO_MIN = 50;
export const BIO_MAX = 1200;

export const validateNomination = ({ awardId, nominee, guardian }) => {
  const errors = {};
  if (!awardId) errors.awardId = 'Choose an award category';
  if (clean(nominee.name).length < 2) errors['nominee.name'] = 'Enter the nominee’s full name';
  if (!isEmail(nominee.email)) errors['nominee.email'] = 'Enter a valid email address';
  if (!isMobile(nominee.mobile)) errors['nominee.mobile'] = 'Enter a 10 to 15 digit mobile number';
  if (!nominee.ageGroup) errors['nominee.ageGroup'] = 'Choose an age group';
  if (!isHttpUrl(nominee.socialUrl)) errors['nominee.socialUrl'] = 'Enter a full link starting with https://';
  const bioLength = clean(nominee.bio).length;
  if (bioLength < BIO_MIN) errors['nominee.bio'] = `Write at least ${BIO_MIN} characters (${bioLength} so far)`;
  if (bioLength > BIO_MAX) errors['nominee.bio'] = `Keep it under ${BIO_MAX} characters`;

  if (nominee.ageGroup === MINOR_AGE_GROUP) {
    if (clean(guardian.name).length < 2) errors['guardian.name'] = 'Enter the parent or guardian’s name';
    if (clean(guardian.relation).length < 2) errors['guardian.relation'] = 'Enter their relationship to the nominee';
    if (!isMobile(guardian.mobile)) errors['guardian.mobile'] = 'Enter a 10 to 15 digit mobile number';
    if (clean(guardian.email) && !isEmail(guardian.email)) errors['guardian.email'] = 'Enter a valid email address';
  }
  return errors;
};

export const buildNominationPayload = ({ awardId, nominationType, nominee, guardian }) => {
  const payload = {
    awardId,
    nominationType,
    nominee: {
      name: clean(nominee.name),
      email: clean(nominee.email),
      mobile: digits(nominee.mobile),
      ageGroup: nominee.ageGroup,
      socialUrl: clean(nominee.socialUrl),
      bio: clean(nominee.bio),
    },
  };
  if (nominee.ageGroup === MINOR_AGE_GROUP) {
    payload.guardian = {
      name: clean(guardian.name),
      relation: clean(guardian.relation),
      mobile: digits(guardian.mobile),
      ...(clean(guardian.email) && { email: clean(guardian.email) }),
    };
  }
  return payload;
};

export const fieldErrorsFromApi = (details = []) =>
  details.reduce((acc, { field, message }) => {
    if (field && !acc[field]) acc[field] = message;
    return acc;
  }, {});
