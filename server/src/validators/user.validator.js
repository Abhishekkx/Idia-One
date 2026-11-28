import { z } from 'zod';
import { ROLES } from '../utils/constants.js';
import { optionalSearch, pagination } from './common.js';

export const adminUsersQuery = z.object({
  ...pagination,
  q: optionalSearch,
  role: z.enum(Object.values(ROLES)).optional(),
});
