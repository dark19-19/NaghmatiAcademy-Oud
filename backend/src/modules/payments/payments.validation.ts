import { z } from 'zod';

export const createPaymentSchema =
  z.object({
    student_id: z.number(),

    amount: z.number().positive(),

    payment_date: z.string().optional(),

    notes: z.string().optional(),
  });

export const updatePaymentSchema =
  z.object({
    amount:
      z.number().positive().optional(),

    payment_date:
      z.string().optional(),

    notes:
      z.string().optional(),
  });