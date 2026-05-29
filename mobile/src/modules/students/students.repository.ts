import {
  dbAll,
  dbGet,
  dbRun,
} from '../../database/helpers';

import {
  CreateStudentDto,
  UpdateStudentDto,
} from './students.types';

export class StudentsRepository {
  async create(data: CreateStudentDto): Promise<number> {
      await dbRun(
    `
    INSERT INTO students (
      first_name,
      last_name,
      contact_info,
      location,
      nationality,
      total_amount,
      total_lessons,
      remaining_lessons,
      start_date,
      lessons_per_week
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      data.first_name,
      data.last_name,
      data.contact_info,
      data.location || null,
      data.nationality || null,
      data.total_amount,
      data.total_lessons,
      data.remaining_lessons,
      data.start_date,
      data.lessons_per_week
    ]
  );
  /*
  GET CREATED STUDENT
  */

  const student =
    await dbGet<any>(
      `
      SELECT id
      FROM students
      ORDER BY id DESC
      LIMIT 1
      `
    );

  if (!student) {
    throw new Error(
      'Failed to create student'
    );
  }

  /*
  CREATE RECURRING LESSONS
  */

  for (const lesson of
    data.lesson_schedules
  ) {
    await dbRun(
      `
      INSERT INTO lessons (
        student_id,
        lesson_day,
        lesson_time,
        duration
      )
      VALUES (?, ?, ?, ?)
      `,
      [
        student.id,
        lesson.lesson_day,
        lesson.lesson_time,
        lesson.duration,
      ]
    );
  }

  return student.id;
  }

  async findAll(
    page: number,
    limit: number,
    search?: string
  ): Promise<any> {
    const offset = (page - 1) * limit;

    let sql = `
      SELECT
      students.*,

      COALESCE(
        SUM(payments.amount),
        0
      ) as paid_amount,

      students.total_amount -
      COALESCE(
        SUM(payments.amount),
        0
      ) as remaining_amount

    FROM students

    LEFT JOIN payments
    ON payments.student_id =
      students.id
    `;

    const params: any[] = [];

    if (search) {
      sql += `
        WHERE
          first_name LIKE ?
          OR last_name LIKE ?
          OR contact_info LIKE ?
      `;

      params.push(
        `%${search}%`,
        `%${search}%`,
        `%${search}%`
      );
    }

    sql += `
      GROUP BY students.id
      ORDER BY students.id DESC
      LIMIT ?
      OFFSET ?
    `;

    params.push(limit, offset);

    return dbAll<any>(sql, params);
  }

  async findById(
    id: number
  ): Promise<any> {
    return dbGet(
    `
    SELECT
      students.*,

      COALESCE(
        SUM(payments.amount),
        0
      ) as paid_amount,

      students.total_amount -
      COALESCE(
        SUM(payments.amount),
        0
      ) as remaining_amount

    FROM students

    LEFT JOIN payments
    ON payments.student_id =
      students.id

    WHERE students.id = ?

    GROUP BY students.id
    `,
    [id]
  );
  }

  async update(
    id: number,
    data: UpdateStudentDto
  ): Promise<void> {
    const fields = Object.keys(data);

    if (!fields.length) {
      return;
    }

    const updates = fields
      .map((field) => `${field} = ?`)
      .join(', ');

    const values = Object.values(data);

    const sql = `
      UPDATE students
      SET
        ${updates},
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;

    await dbRun(sql, [...values, id]);
  }

  async delete(id: number): Promise<void> {
    await dbRun(
      `DELETE FROM students WHERE id = ?`,
      [id]
    );
  }

  async deleteStudentWithEverything(id: number): Promise<void> {
    const sql1 = `DELETE FROM payments WHERE student_id = ?`;
    await dbRun(sql1, [id]);

    const sql2 = `DELETE FROM lesson_attendance WHERE lesson_id IN (SELECT id FROM lessons WHERE student_id = ?)`
    await dbRun(sql2, [id])

    const sql3 = 'DELETE FROM lessons WHERE student_id = ?';
    await dbRun(sql3, [id]);

    const sql4 = 'DELETE FROM students WHERE id = ?';
    await dbRun(sql4, [id]);
  }

  async  getStudentLessons(
  studentId: number
) {
  return dbAll(
    `
    SELECT *
    FROM lessons

    WHERE student_id = ?

    ORDER BY id DESC
    `,
    [studentId]
  );
}

 async  getStudentAttendance(
  studentId: number
) {
  return dbAll(
    `
    SELECT
      lesson_attendance.*,

      lessons.lesson_day,

      lessons.lesson_time

    FROM lesson_attendance

    INNER JOIN lessons
    ON lessons.id =
      lesson_attendance.lesson_id

    WHERE lessons.student_id = ?

    ORDER BY completed_at DESC
    `,
    [studentId]
  );
}
 async getStudentPayments(
  studentId: number
) {
  return dbAll(
    `
    SELECT *
    FROM payments

    WHERE student_id = ?

    ORDER BY payment_date DESC
    `,
    [studentId]
  );
}
async createAttendance(lessonId: number, weekStartDate: string, completedAt: string): Promise<void> {
  await dbRun(
    `INSERT INTO lesson_attendance (lesson_id, week_start_date, completed_at) VALUES (?, ?, ?)`,
    [lessonId, weekStartDate, completedAt]
  );
}

async updateRemainingLessons(studentId: number, remaining: number): Promise<void> {
  await dbRun(`UPDATE students SET remaining_lessons = ? WHERE id = ?`, [remaining, studentId]);
}

async getAll(search: string) {
  const sql= `SELECT * FROM students
          WHERE
          first_name LIKE ?
          OR last_name LIKE ?
          OR contact_info LIKE ?`
  return dbAll(sql, [`%${search}%`,`%${search}%`,`%${search}%`])
}
}