import { z } from "zod";
export const lessonScheduleSchema = z.object({
  lesson_day: z.string(),

  lesson_time: z.string(),

  duration: z.number().positive(),
});

export const createStudentSchema = z
  .object({
    first_name: z.string().min(1, "First name is required"),

    last_name: z.string().min(1, "Last name is required"),

    contact_info: z.string().optional(),

    location: z.string().optional(),

    nationality: z.string().optional(),

    total_amount: z.number().positive("Total amount must be positive"),

    start_date: z.string().optional(),

    lessons_per_week: z.number().optional(),

    total_lessons: z.number().positive(),

    remaining_lessons: z.number().positive(),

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
