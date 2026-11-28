import { z } from 'zod';
import {
  AGE_GROUPS,
  MINOR_AGE_GROUP,
  NOMINATION_STATUS,
  NOMINATION_TYPES,
} from '../utils/constants.js';
import { email, httpUrl, mobile, objectId, optionalSearch, pagination } from './common.js';

const guardianSchema = z.object({
  name: z.string().trim().min(2, 'Guardian name is required').max(80),
  relation: z.string().trim().min(2, 'Relationship is required').max(40),
  mobile,
  email: email.optional().or(z.literal('').transform(() => undefined)),
});

export const createNominationSchema = z
  .object({
    awardId: objectId,
    nominationType: z.enum(NOMINATION_TYPES),
    nominee: z.object({
      name: z.string().trim().min(2, 'Nominee name is required').max(80),
      email,
      mobile,
      ageGroup: z.enum(AGE_GROUPS),
      socialUrl: httpUrl,
      bio: z
        .string()
        .trim()
        .min(50, 'Introduction must be at least 50 characters')
        .max(1200, 'Introduction must be at most 1200 characters'),
    }),
    guardian: guardianSchema.optional(),
  })
  .superRefine((body, ctx) => {
    if (body.nominee.ageGroup === MINOR_AGE_GROUP && !body.guardian) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['guardian'],
        message: 'Parent or guardian details are required for nominees aged 8-17',
      });
    }
  })
  .transform((body) =>
    body.nominee.ageGroup === MINOR_AGE_GROUP ? body : { ...body, guardian: undefined },
  );

export const updateStatusSchema = z.object({
  status: z.enum(Object.values(NOMINATION_STATUS)),
  remarks: z.string().trim().max(500).optional(),
});

export const myNominationsQuery = z.object({
  ...pagination,
  status: z.enum(Object.values(NOMINATION_STATUS)).optional(),
});

export const adminNominationsQuery = z.object({
  ...pagination,
  q: optionalSearch,
  status: z.enum(Object.values(NOMINATION_STATUS)).optional(),
  award: objectId.optional(),
  ageGroup: z.enum(AGE_GROUPS).optional(),
  sort: z.enum(['newest', 'oldest']).default('newest'),
});
