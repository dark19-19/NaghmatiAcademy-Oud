import { z } from "zod";
export const lessonScheduleSchema = z.object({
  lesson_day: z.string(),

  lesson_time: z.string(),

  duration: z.number().positive(),
});

export const createStudentSchema = z
  .object({
    name: z.string().min(1, "Name is required"),

    location: z.string().optional(),

    total_amount: z.number().nonnegative("Total amount must be non-negative"),

    
    start_date: z.string().optional(),
    
    total_lessons: z.number().positive(),
    
    remaining_lessons: z.number().nonnegative(),
    remaining_amount: z.number().nonnegative("Remaining amount must be non-negative").optional(),

    is_temporary: z.number().optional(),

    lesson_schedules: z.array(lessonScheduleSchema),

    notes: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    const seen = new Set<string>();

    data.lesson_schedules.forEach((schedule, index) => {
      const key = `${schedule.lesson_day}:${schedule.lesson_time}`;

      if (seen.has(key)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "يوجد يوم ووقت درس مكرر في الجدول",
          path: ["lesson_schedules", index],
        });
      } else {
        seen.add(key);
      }
    });
  });
