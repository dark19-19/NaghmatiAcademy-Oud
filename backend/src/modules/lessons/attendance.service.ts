import {
  dbRun,
  dbGet,
} from '../../database/helpers/sqlite';

import { getWeekStartDate }
from '../../utils/getWeekStartDate';

import { dbAll }
from '../../database/helpers/sqlite';

import { getCurrentDay }
from '../../utils/getCurrentDay';

import { timeToMinutes }
from '../../utils/timeToMinutes';

export async function completeLesson(
  lessonId: number
) {
  /*
  GET LESSON
  */

  const lesson =
    await dbGet<any>(
      `
      SELECT *
      FROM lessons
      WHERE id = ?
      `,
      [lessonId]
    );

  if (!lesson) {
    throw new Error(
      'Lesson not found'
    );
  }

  /*
  GET STUDENT
  */

  const student =
    await dbGet<any>(
      `
      SELECT *
      FROM students
      WHERE id = ?
      `,
      [lesson.student_id]
    );

  if (!student) {
    throw new Error(
      'Student not found'
    );
  }

  /*
  CHECK REMAINING
  */

  if (
    student.remaining_lessons <= 0
  ) {
    throw new Error(
      'No remaining lessons'
    );
  }

  /*
  CURRENT WEEK
  */

  const weekStartDate =
    getWeekStartDate();

  /*
  PREVENT DUPLICATE
  */

  const existingAttendance =
    await dbGet<any>(
      `
      SELECT *
      FROM lesson_attendance

      WHERE lesson_id = ?
      AND week_start_date = ?
      `,
      [
        lessonId,
        weekStartDate,
      ]
    );

  if (existingAttendance) {
    throw new Error(
      'Lesson already completed this week'
    );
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
    [
      lessonId,
      weekStartDate,
      new Date().toISOString(),
    ]
  );

  /*
  DECREMENT REMAINING
  */

  const remaining =
    student.remaining_lessons - 1;

  await dbRun(
    `
    UPDATE students

    SET remaining_lessons = ?

    WHERE id = ?
    `,
    [
      remaining,
      student.id,
    ]
  );

  /*
  STOP RECURRENCE
  */

  if (remaining <= 0) {
    await dbRun(
      `
      DELETE FROM lessons

      WHERE student_id = ?
      `,
      [student.id]
    );
  }

  return {
    success: true,
  };
}

export async function autoCompleteTodayLessons() {
  const currentDay =
    getCurrentDay();

  /*
  CURRENT TIME
  */

  const now =
    new Date();

  const currentMinutes =
    now.getHours() * 60 +
    now.getMinutes();

  /*
  GET TODAY LESSONS
  */

  const lessons =
    await dbAll<any>(
      `
      SELECT *
      FROM lessons
      WHERE lesson_day = ?
      `,
      [currentDay]
    );

  for (const lesson of lessons) {
    try {
      /*
      LESSON TIME
      */

      const lessonMinutes =
        timeToMinutes(
          lesson.lesson_time
        );

      /*
      ONLY PAST LESSONS
      */

      if (
        lessonMinutes >
        currentMinutes
      ) {
        continue;
      }

      /*
      COMPLETE
      */

      await completeLesson(
        lesson.id
      );
    } catch (err) {
      /*
      ignore duplicates
      and already completed
      */
    }
  }
}

export async function getLessonAttendance(
  lessonId: number
) {
  return dbAll(
    `
    SELECT *
    FROM lesson_attendance

    WHERE lesson_id = ?

    ORDER BY completed_at DESC
    `,
    [lessonId]
  );
}