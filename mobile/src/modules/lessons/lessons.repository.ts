import { dbAll, dbGet, dbRun } from "../../database/helpers";
import { CreateLessonDto, UpdateLessonDto } from "./lessons.types";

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
    return dbAll(
      `
    SELECT
      lessons.*,
      students.name,
      students.remaining_lessons,
      students.location,
      students.total_lessons,
      students.attended_count,
      students.remaining_amount,
      students.is_temporary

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

      students.name,
      students.remaining_lessons,
      student.remaining_amount,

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

  async getTodayLessons(currentDay: string) {
    return dbAll<any>(
      `
    SELECT l.*, s.name
    FROM lessons l
    INNER JOIN students s ON s.id = l.student_id
    WHERE LOWER(l.lesson_day) = LOWER(?)
    ORDER BY l.lesson_time ASC
    `,
      [currentDay],
    );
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
