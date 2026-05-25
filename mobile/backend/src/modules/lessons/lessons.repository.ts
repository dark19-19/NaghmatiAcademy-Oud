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

    const student = await dbGet('SELECT * FROM students WHERE id = ?', [data.student_id])
    const newLessonsNumber = student.total_lessons + 1;
    const newWeelyLessons = student.lessons_per_week + 1;

    await dbRun('UPDATE students SET total_lessons = ?', [newLessonsNumber])
    await dbRun('UPDATE students SET lessons_per_week = ?', [newWeelyLessons])
  },

  async findAll() {
    return dbAll(
      `
    SELECT
      lessons.*,

      students.first_name,
      students.last_name,

     EXISTS (
  SELECT 1

  FROM lesson_attendance la

  WHERE la.lesson_id = lessons.id

  AND datetime(
    la.completed_at
  ) >= datetime(
    'now',
    '-6 days'
  )
    ) AS attended_this_week

    FROM lessons

    INNER JOIN students
      ON students.id = lessons.student_id

    ORDER BY lessons.id DESC
  `
    );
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

    /*
  CURRENT TIME
  */

    const currentHours = now.getHours();

    const currentMinutes = now.getMinutes();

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

      const parts = time.split(" ");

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

      if (!passed) {
        continue;
      }

      /*
    CHECK IF ALREADY COMPLETED TODAY
    */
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

      const startOfWeek = new Date(now);

      startOfWeek.setDate(now.getDate() - now.getDay());

      startOfWeek.setHours(0, 0, 0, 0);

      const weekStartDate = startOfWeek.toISOString();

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
        [lesson.id, new Date().toISOString(), weekStartDate],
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

      if (!student) {
        continue;
      }

      /*
    CALCULATE REMAINING
    */

      const remaining = Math.max(0, Number(student.remaining_lessons || 0) - 1);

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

  async getTodayLessons(currentDay: string) {
    const lessons = await dbAll<any>(
      `
    SELECT
      l.*,

      s.first_name,
      s.last_name,

     EXISTS (
  SELECT 1

  FROM lesson_attendance la

  WHERE la.lesson_id = l.id

  AND datetime(
    la.completed_at
  ) >= datetime(
    'now',
    '-6 days'
  )
)
AS attended_this_week

    FROM lessons l

    INNER JOIN students s
      ON s.id = l.student_id

    WHERE l.lesson_day = ?

    ORDER BY l.lesson_time ASC
    `,
      [currentDay],
    );
    return lessons;
  },
async checkLessonAvailability(
  lessonDay: string,
  lessonTime: string
) {
  const lesson =
    await dbGet(
      `
      SELECT id

      FROM lessons

      WHERE lesson_day = ?
      AND lesson_time = ?

      LIMIT 1
      `,
      [
        lessonDay,
        lessonTime,
      ]
    );

  return !lesson;
}
};
