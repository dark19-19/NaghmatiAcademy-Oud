import { z } from 'zod';

const days = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export const createLessonSchema =
  z.object({
    student_id:
      z.number(),

    lesson_day:
      z.enum(days as [string, ...string[]]),

    lesson_time:
      z.string().min(1),

    duration:
      z.number().positive(),

    notes:
      z.string()
        .optional(),
  });

export const updateLessonSchema =
  z.object({
    lesson_day:
      z.enum(days as [string, ...string[]])
        .optional(),

    lesson_time:
      z.string()
        .min(1)
        .optional(),

    duration:
      z.number()
        .positive()
        .optional(),

    notes:
      z.string()
        .optional(),
  });