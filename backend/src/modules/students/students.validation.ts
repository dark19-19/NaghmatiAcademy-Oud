import { z } from 'zod';

export const createStudentSchema = z.object({
  first_name: z
    .string()
    .min(1, 'First name is required'),

  last_name: z
    .string()
    .min(1, 'Last name is required'),

  contact_info: z.string().optional(),

  location: z.string().optional(),

  nationality: z.string().optional(),

  total_amount: z
    .number()
    .positive('Total amount must be positive'),

  start_date: z.string().optional(),

  lessons_per_week: z.number().optional(),

  notes: z.string().optional(),
});

export const updateStudentSchema =
  createStudentSchema.partial();