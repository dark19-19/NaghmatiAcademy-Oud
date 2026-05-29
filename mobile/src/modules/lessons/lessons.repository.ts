import { dbAll, dbGet, dbRun } from "../../database/helpers";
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

    const student = await dbGet<any>("SELECT * FROM students WHERE id = ?", [
      data.student_id,
    ]);
    const newTotalLessons = (student?.total_lessons || 0) + 1;
    const newWeeklyLessons = (student?.lessons_per_week || 0) + 1;
    const newRemainingLessons = (student?.remaining_lessons || 0) + 1;

    await dbRun("UPDATE students SET total_lessons = ? WHERE id = ?", [newTotalLessons, data.student_id]);
    await dbRun("UPDATE students SET lessons_per_week = ? WHERE id = ?", [newWeeklyLessons, data.student_id]);
    await dbRun("UPDATE students SET remaining_lessons = ? WHERE id = ?", [newRemainingLessons, data.student_id]);
  },

  async findAll() {
    return dbAll(
      `
    SELECT
      lessons.*,

      students.first_name,
      students.last_name,
      students.remaining_lessons,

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
  `,
    );
  },

  async findById(id: number) {
    return dbGet(
      `
    SELECT
      lessons.*,

      students.first_name,
      students.last_name,
      students.remaining_lessons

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

    WHERE LOWER(l.lesson_day) = LOWER(?)

    ORDER BY l.lesson_time ASC
    `,
      [currentDay],
    );
    return lessons;
  },
  async checkLessonAvailability(
    lessonDay: string,
    lessonTime: string,
    excludeLessonId?: number,
  ) {
    const query = `
      SELECT id

      FROM lessons

      WHERE LOWER(lesson_day) = LOWER(?)
      AND TRIM(lesson_time) = TRIM(?)
      AND (
        is_active = 1
        OR is_active = 'true'
        OR is_active IS NULL
      )
      ${excludeLessonId ? "AND id != ?" : ""}

      LIMIT 1
      `;

    const params = excludeLessonId
      ? [lessonDay, lessonTime, excludeLessonId]
      : [lessonDay, lessonTime];

    const lesson = await dbGet(query, params);

    return !lesson;
  },
};
