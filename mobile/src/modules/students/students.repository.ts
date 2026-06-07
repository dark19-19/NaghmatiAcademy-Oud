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
      name,
      location,
      total_amount,
      total_lessons,
      remaining_lessons,
      remaining_amount,
      start_date,
      notes,
      is_temporary
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      data.name,
      data.location || null,
      data.total_amount,
      data.total_lessons,
      data.remaining_lessons,
      data.remaining_amount,
      data.start_date,
      data.notes || null,
      data.is_temporary ?? 0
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
      ) as paid_amount

    FROM students

    LEFT JOIN payments
    ON payments.student_id =
      students.id
    `;

    const params: any[] = [];

    if (search) {
      sql += `
        WHERE
          name LIKE ?
      `;

      params.push(
        `%${search}%`,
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
      ) as paid_amount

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
    await dbRun(`DELETE FROM payments WHERE student_id = ?`, [id]);
    await dbRun('DELETE FROM lessons WHERE student_id = ?', [id]);
    await dbRun('DELETE FROM students WHERE id = ?', [id]);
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
async renew(studentId: number): Promise<void> {
  const student = await this.findById(studentId);
  await dbRun(
    `UPDATE students SET attended_count = 0, remaining_amount = total_amount WHERE id = ?`,
    [studentId],
  );
}

async incrementAttendedCount(studentId: number): Promise<void> {
  await dbRun(`UPDATE students SET attended_count = attended_count + 1 WHERE id = ?`, [studentId]);

  const student = await dbGet<any>(`SELECT is_temporary, total_lessons, attended_count FROM students WHERE id = ?`, [studentId]);
  if (student?.is_temporary && student.attended_count >= 1) {
    await this.deleteStudentWithEverything(studentId);
  }
}

async decrementAttendedCount(studentId: number): Promise<void> {
  await dbRun(`UPDATE students SET attended_count = MAX(0, attended_count - 1) WHERE id = ?`, [studentId]);
}

async getAll(search: string) {
  const sql= `SELECT * FROM students
          WHERE
          name LIKE ?`
  return dbAll(sql, [`%${search}%`])
}
}