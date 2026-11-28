import { z } from 'zod';
import { AGE_GROUPS, AWARD_TRACKS } from '../utils/constants.js';
import { optionalSearch, pagination } from './common.js';

const eligibility = z
  .array(z.string().trim().min(3, 'Each criterion needs at least 3 characters').max(200))
  .min(1, 'Add at least one eligibility criterion')
  .max(10);

const ageGroups = z.array(z.enum(AGE_GROUPS)).min(1, 'Select at least one age group');

export const createAwardSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(100),
  track: z.enum(AWARD_TRACKS),
  description: z.string().trim().min(20, 'Description must be at least 20 characters').max(600),
  eligibility,
  ageGroups: ageGroups.transform((list) => [...new Set(list)]),
  isActive: z.boolean().optional(),
});

export const updateAwardSchema = createAwardSchema
  .partial()
  .refine((body) => Object.keys(body).length > 0, { message: 'Provide at least one field to update' });

const listBase = {
  ...pagination,
  limit: z.coerce.number().int().min(1).max(100).default(12),
  q: optionalSearch,
  track: z.enum(AWARD_TRACKS).optional(),
  ageGroup: z.enum(AGE_GROUPS).optional(),
};

export const listAwardsQuery = z.object(listBase);

export const adminListAwardsQuery = z.object({
  ...listBase,
  status: z.enum(['active', 'inactive']).optional(),
});
