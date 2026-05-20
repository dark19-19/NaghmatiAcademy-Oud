import {
  dbAll,
  dbGet,
  dbRun,
} from '../../database/helpers/sqlite';

import {
  CreateStudentDTO,
  Student,
  UpdateStudentDTO,
} from './students.types';

export class StudentsRepository {
  async create(data: CreateStudentDTO): Promise<void> {
    const sql = `
      INSERT INTO students (
        first_name,
        last_name,
        contact_info,
        location,
        nationality,
        total_amount,
        start_date,
        lessons_per_week,
        notes
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    await dbRun(sql, [
      data.first_name,
      data.last_name,
      data.contact_info,
      data.location,
      data.nationality,
      data.total_amount,
      data.start_date,
      data.lessons_per_week,
      data.notes,
    ]);
  }

  async findAll(
    page: number,
    limit: number,
    search?: string
  ): Promise<Student[]> {
    const offset = (page - 1) * limit;

    let sql = `
      SELECT *
      FROM students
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
      ORDER BY created_at DESC
      LIMIT ?
      OFFSET ?
    `;

    params.push(limit, offset);

    return dbAll<Student>(sql, params);
  }

  async findById(
    id: number
  ): Promise<Student | undefined> {
    return dbGet<Student>(
      `SELECT * FROM students WHERE id = ?`,
      [id]
    );
  }

  async update(
    id: number,
    data: UpdateStudentDTO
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

    const sql2 = 'DELETE FROM lessons WHERE student_id = ?';
    await dbRun(sql2, [id]);

    const sql3 = 'DELETE FROM students WHERE id = ?';
    await dbRun(sql3, [id]);
  }
}