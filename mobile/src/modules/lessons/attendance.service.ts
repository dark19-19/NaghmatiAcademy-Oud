import { dbRun, dbGet } from "../../database/helpers";

import { getWeekStartDate } from "../../utils/getWeekStartDate";

import { dbAll } from "../../database/helpers";

import { getCurrentDay } from "../../utils/getCurrentDay";

import { timeToMinutes } from "../../utils/timeToMinutes";

export async function completeLesson(lessonId: number) {
  /*
  GET LESSON
  */

  const lesson = await dbGet<any>(
    `
      SELECT *
      FROM lessons
      WHERE id = ?
      `,
    [lessonId],
  );

  if (!lesson) {
    throw new Error("Lesson not found");
  }

  /*
  GET STUDENT
  */

  const student = await dbGet<any>(
    `
      SELECT *
      FROM students
      WHERE id = ?
      `,
    [lesson.student_id],
  );

  if (!student) {
    throw new Error("Student not found");
  }

  /*
  CHECK REMAINING
  */

  if (student.remaining_lessons <= 0) {
    throw new Error("No remaining lessons");
  }

  /*
  CURRENT WEEK
  */

  const weekStartDate = getWeekStartDate();

  /*
  PREVENT DUPLICATE
  */

  const existingAttendance = await dbGet<any>(
    `
      SELECT *
      FROM lesson_attendance

      WHERE lesson_id = ?
      AND week_start_date = ?
      `,
    [lessonId, weekStartDate],
  );

  if (existingAttendance) {
    throw new Error("Lesson already completed this week");
  }

  /*
  CREATE ATTENDANCE
  */

  await dbRun(
    `
    INSERT INTO lesson_attendance (
      lesson_id,
      week_start_date,
      completed_at
    )
    VALUES (?, ?, ?)
    `,
    [lessonId, weekStartDate, new Date().toISOString()],
  );

  /*
  DECREMENT REMAINING
  */

  const remaining = student.remaining_lessons - 1;

  await dbRun(
    `
    UPDATE students

    SET remaining_lessons = ?

    WHERE id = ?
    `,
    [remaining, student.id],
  );

  /*
  STOP RECURRENCE
  */

  if (remaining <= 0) {
    await dbRun(
      `
  UPDATE lessons

  SET is_active = 0

  WHERE student_id = ?
  `,
      [student.id],
    );
  }

  return {
    success: true,
  };
}

export async function autoCompleteTodayLessons() {
  const currentDay = getCurrentDay();

  /*
  CURRENT TIME
  */

  const now = new Date();

  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  /*
  GET TODAY LESSONS
  */

  const lessons = await dbAll<any>(
    `
      SELECT *
      FROM lessons
      WHERE LOWER(lesson_day) = LOWER(?)
      AND (
        is_active = 1
        OR is_active = 'ture'
        OR is_active = 'true'
        OR is_active IS NULL
      )
      `,
    [currentDay],
  );

  for (const lesson of lessons) {
    try {
      if (!lesson.lesson_time) {
        continue;
      }

      const normalizedTime = lesson.lesson_time.trim().toUpperCase();
      const parsedTime = normalizedTime.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/);
      if (!parsedTime) {
        continue;
      }

      const [, hourStr, minuteStr, period] = parsedTime;
      const lessonHourRaw = Number(hourStr);
      const lessonMinute = Number(minuteStr);

      if (isNaN(lessonHourRaw) || isNaN(lessonMinute)) {
        continue;
      }

      let lessonHour = lessonHourRaw;
      if (period === "PM" && lessonHour !== 12) {
        lessonHour += 12;
      }

      if (period === "AM" && lessonHour === 12) {
        lessonHour = 0;
      }

      const lessonMinutes = lessonHour * 60 + lessonMinute;

      /*
      ONLY PAST LESSONS
      */

      if (lessonMinutes > currentMinutes) {
        continue;
      }

      const lessonDate = new Date(now);
      lessonDate.setHours(lessonHour, lessonMinute, 0, 0);

      /*
      CHECK IF ALREADY COMPLETED IN THE LAST 6 DAYS
      */
      const attendance = await dbGet<any>(
        `
      SELECT *
      FROM lesson_attendance
      WHERE lesson_id = ?
      AND completed_at >= datetime('now','-6 days')
      LIMIT 1
      `,
        [lesson.id],
      );

      if (attendance) {
        continue;
      }

      /*
START OF WEEK
*/

      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay());
      startOfWeek.setHours(0, 0, 0, 0);
      const weekStartDate = startOfWeek.toISOString();

      await dbRun(
        `
    INSERT INTO lesson_attendance (
      lesson_id,
      completed_at,
      week_start_date
    )

    VALUES (?, ?, ?)
    `,
        [lesson.id, lessonDate.toISOString(), weekStartDate],
      );

      const student = await dbGet<any>(
        `
        SELECT *
        FROM students
        WHERE id = ?
        `,
        [lesson.student_id],
      );

      if (!student) {
        continue;
      }

      const remaining = Math.max(0, Number(student.remaining_lessons || 0) - 1);

      await dbRun(
        `
      UPDATE students

      SET remaining_lessons = ?

      WHERE id = ?
      `,
        [remaining, student.id],
      );

      if (remaining <= 0) {
        await dbRun(
          `
        UPDATE lessons

        SET is_active = 0

        WHERE student_id = ?
        `,
          [student.id],
        );
      }
    } catch (err) {
      /*
      ignore duplicates
      and already completed
      */
    }
  }
}

export async function getLessonAttendance(lessonId: number) {
  return dbAll(
    `
    SELECT *
    FROM lesson_attendance

    WHERE lesson_id = ?

    ORDER BY completed_at DESC
    `,
    [lessonId],
  );
}
