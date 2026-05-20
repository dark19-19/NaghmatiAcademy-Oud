import { dbAll, dbGet, dbRun } from '../../database/helpers/sqlite';
import {
  CreateLessonDTO,
  UpdateLessonDTO,
} from './lessons.types';

export const LessonsRepository = {
  async create(data: CreateLessonDTO) {
    const sql = `
      INSERT INTO lessons (
        student_id,
        lesson_datetime,
        duration,
        notes
      ) VALUES (?, ?, ?, ?)
    `;
    await dbRun(sql, [ data.student_id,
      data.lesson_datetime,
      data.duration,
      data.notes || null
    ]);
  },

  async findAll() {
    return dbAll(`
      SELECT
        lessons.*,

        students.first_name,
        students.last_name

      FROM lessons

      INNER JOIN students
      ON lessons.student_id = students.id

      ORDER BY lesson_datetime ASC
    `)
  },

  async findById(id: number) {
    const sql = `SELECT * FROM lessons WHERE id = ?`
    return dbGet(sql, [id]);
  },

  async update(id: number, data: UpdateLessonDTO) {

    const fields = Object.keys(data);

    if (!fields.length) {
      return;
    }

        const updates = fields
      .map((field) => `${field} = ?`)
      .join(', ');

    const values = Object.values(data);

       const sql = `
      UPDATE lessons
      SET
        ${updates},
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;

    await dbRun(sql, [...values, id]);
  },

  async delete(id: number) {
    return dbRun(`DELETE FROM lessons WHERE id = ?`, [id]);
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

  async getTodayLessons() {
    const sql = `
    SELECT
      lessons.*,

      students.first_name,
      students.last_name

    FROM lessons

    INNER JOIN students
      ON students.id = lessons.student_id

    WHERE DATE(lesson_datetime)
      = DATE('now', 'localtime')

    ORDER BY lesson_datetime ASC
  `;

  return await dbAll(sql);
  }
};