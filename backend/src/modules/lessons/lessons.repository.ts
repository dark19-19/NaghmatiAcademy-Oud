import { dbAll, dbGet, dbRun } from "../../database/helpers/sqlite";
import { CreateLessonDto, UpdateLessonDto } from "./lessons.types";

import { getCurrentDay } from "../../utils/getCurrentDay";

export const LessonsRepository = {
  async create(data: CreateLessonDto) {
    await dbRun(
      `
    INSERT INTO lessons (
      student_id,
      lesson_day,
      lesson_time,
      duration,
      notes
    )
    VALUES (?, ?, ?, ?, ?)
    `,
      [
        data.student_id,
        data.lesson_day,
        data.lesson_time,
        data.duration,
        data.notes || null,
      ],
    );
  },

  async findAll() {
    return dbAll(`
    SELECT
      lessons.*,

      students.first_name,
      students.last_name

    FROM lessons

    INNER JOIN students
      ON students.id = lessons.student_id

    ORDER BY lessons.id DESC
  `);
  },

  async findById(id: number) {
    return dbGet(
      `
    SELECT
      lessons.*,

      students.first_name,
      students.last_name

    FROM lessons

    INNER JOIN students
      ON students.id = lessons.student_id

    WHERE lessons.id = ?
    `,
      [id],
    );
  },

  async update(id: number, data: UpdateLessonDto) {
    await dbRun(
      `
    UPDATE lessons
    SET
      lesson_day = ?,
      lesson_time = ?,
      duration = ?,
      notes = ?,
      updated_at = CURRENT_TIMESTAMP

    WHERE id = ?
    `,
      [
        data.lesson_day,
        data.lesson_time,
        data.duration,
        data.notes || null,
        id,
      ],
    );
  },

  async delete(id: number) {
    await dbRun(
      `
    DELETE FROM lessons
    WHERE id = ?
    `,
      [id],
    );
  },

  async findScheduled() {
    return dbAll(`SELECT * FROM lessons WHERE status = 'scheduled'`);
  },

  async autoCompleteLessons() {
    /*
  TODAY
  */

    const now = new Date();

    const days = [
      "sunday",
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
    ];

    const todayName = getCurrentDay();

    console.log("Today:", todayName);

    /*
  CURRENT TIME
  */

    const currentHours = now.getHours();

    const currentMinutes = now.getMinutes();

    console.log("Hours:", currentHours);
    console.log("Mins:", currentMinutes);

    /*
  GET TODAY ACTIVE LESSONS
  */

    const lessons = await dbAll<any>(
      `
      SELECT *
      FROM lessons

      WHERE lesson_day = ?
      AND is_active LIKE 1
      `,
      [todayName],
    );
    console.log("Lessons Today:", lessons);

    /*
  LOOP LESSONS
  */

    for (const lesson of lessons) {
      /*
    VALIDATE TIME
    */

      if (!lesson.lesson_time) {
        continue;
      }

      /*
    EXAMPLE:
    1:30 PM
    */

      const time = lesson.lesson_time.trim();
      console.log("Time:", time);

      const parts = time.split(" ");
      console.log("Parts:", parts);

      /*
    INVALID FORMAT
    */

      if (parts.length !== 2) {
        continue;
      }

      const [rawTime, period] = parts;

      const timeParts = rawTime.split(":");

      /*
    INVALID FORMAT
    */

      if (timeParts.length !== 2) {
        continue;
      }

      const [hourStr, minuteStr] = timeParts;

      let lessonHours = Number(hourStr);

      const lessonMinutes = Number(minuteStr);

      console.log("Lesson HRS:", lessonHours);
      console.log("Lesson MINS:", lessonMinutes);

      /*
    INVALID NUMBERS
    */

      if (isNaN(lessonHours) || isNaN(lessonMinutes)) {
        continue;
      }

      /*
    CONVERT TO 24H
    */

      if (period === "PM" && lessonHours !== 12) {
        lessonHours += 12;
      }

      if (period === "AM" && lessonHours === 12) {
        lessonHours = 0;
      }

      /*
    CHECK IF LESSON TIME PASSED
    */

      const passed =
        lessonHours < currentHours ||
        (lessonHours === currentHours && lessonMinutes <= currentMinutes);

      console.log("Passed:", passed);

      if (!passed) {
        continue;
      }

      /*
    CHECK IF ALREADY COMPLETED TODAY
    */
      console.log("Lesson:", lesson);
      const attendance = await dbGet<any>(
        `
    SELECT la.*

    FROM lesson_attendance la

    INNER JOIN lessons l
      ON l.id = la.lesson_id

    WHERE
      l.student_id = ?
      AND l.lesson_day = ?

      AND la.completed_at
        >= datetime(
          'now',
          '-7 days'
        )

    LIMIT 1
    `,
        [lesson.student_id, lesson.lesson_day],
      );
      console.log("Attendance:", attendance);

      /*
    ALREADY COMPLETED
    */

      if (attendance) {
        continue;
      }

      /*
    CREATE ATTENDANCE
    */

      /*
START OF WEEK
*/

const startOfWeek =
  new Date(now);

startOfWeek.setDate(
  now.getDate() -
  now.getDay()
);

startOfWeek.setHours(
  0,
  0,
  0,
  0
);

const weekStartDate =
  startOfWeek
    .toISOString();

/*
CREATE ATTENDANCE
*/

await dbRun(
  `
  INSERT INTO lesson_attendance (
    lesson_id,
    completed_at,
    week_start_date
  )

  VALUES (?, ?, ?)
  `,
  [
    lesson.id,

    new Date()
      .toISOString(),

    weekStartDate,
  ]
);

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

      console.log("Student:", student);

      if (!student) {
        continue;
      }

      /*
    CALCULATE REMAINING
    */

      const remaining = Math.max(0, Number(student.remaining_lessons || 0) - 1);
      console.log("Remaining:", remaining);

      /*
    UPDATE REMAINING
    */

      await dbRun(
        `
      UPDATE students

      SET remaining_lessons = ?

      WHERE id = ?
      `,
        [remaining, student.id],
      );

      /*
    DEACTIVATE LESSONS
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
    }
  },

  async getTodayLessons(currentDay: string, weekStartDate: string) {
    const sql = `
    SELECT
      lessons.*,

      students.first_name,
      students.last_name,

      CASE
        WHEN lesson_attendance.id
        IS NOT NULL

        THEN 1

        ELSE 0
      END AS is_completed

    FROM lessons

    INNER JOIN students
      ON students.id = lessons.student_id

    LEFT JOIN lesson_attendance
      ON lesson_attendance.lesson_id
      = lessons.id

      AND lesson_attendance.week_start_date
      = ?

    WHERE lessons.lesson_day = ?

    ORDER BY lessons.lesson_time ASC
    `;

    return await dbAll(sql, [weekStartDate, currentDay]);
  },
};
