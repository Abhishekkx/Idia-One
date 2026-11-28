import { z } from 'zod';
import mongoose from 'mongoose';

export const objectId = z
  .string()
  .refine((value) => mongoose.isValidObjectId(value), { message: 'Invalid identifier' });

export const idParams = z.object({ id: objectId });

export const email = z.string().trim().toLowerCase().email('Enter a valid email address');

export const mobile = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s-]/g, ''))
  .refine((value) => /^\+?\d{10,15}$/.test(value), {
    message: 'Enter a valid mobile number (10 to 15 digits)',
  });

export const httpUrl = z
  .string()
  .trim()
  .url('Enter a valid URL')
  .refine((value) => /^https?:\/\//i.test(value), { message: 'URL must start with http or https' });

export const pagination = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
};

export const optionalSearch = z.string().trim().max(100).optional();
