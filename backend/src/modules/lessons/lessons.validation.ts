import { z } from 'zod';

export const createLessonSchema = z.object({
  student_id: z.coerce.number().int().positive(),

  lesson_datetime: z
    .string()
    .refine((val) => !isNaN(Date.parse(val)), {
      message: 'Invalid date format',
    }),

  duration: z.coerce.number().int().positive(),

  notes: z.string().optional(),
});

export const updateLessonSchema = z.object({
  lesson_datetime: z
    .string()
    .refine((val) => !isNaN(Date.parse(val)), {
      message: 'Invalid date format',
    })
    .optional(),

  duration: z.number().int().positive().optional(),

  status: z
    .enum(['scheduled', 'completed', 'cancelled'])
    .optional(),

  notes: z.string().optional(),
});