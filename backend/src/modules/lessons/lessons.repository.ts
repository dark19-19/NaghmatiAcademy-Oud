import { dbAll, dbGet, dbRun } from '../../database/helpers/sqlite';
import {
  CreateLessonDto,
  UpdateLessonDto,
} from './lessons.types';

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
    ]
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
    [id]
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
    ]
  );
  },

  async delete(id: number) {
    await dbRun(
    `
    DELETE FROM lessons
    WHERE id = ?
    `,
    [id]
  );
  },

  async findScheduled() {
    return dbAll(`SELECT * FROM lessons WHERE status = 'scheduled'`)
  },

  async autoCompleteLessons() {
    const sql = `
    UPDATE lessons

    SET
      status = 'completed',
      updated_at = CURRENT_TIMESTAMP

    WHERE
      status = 'scheduled'

      AND datetime(lesson_datetime)
      <= datetime('now', 'localtime')
    `
    await dbRun(sql);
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
    `

  return await dbAll(sql, [weekStartDate, currentDay]);
  }
};