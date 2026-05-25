import { dbRun, dbGet, dbAll } from '../../database/helpers/sqlite';

export const paymentsRepository = {
  async create(data: any) {
    const sql =`
      INSERT INTO payments (
        student_id,
        amount,
        payment_date,
        notes
      )
      VALUES (?, ?, ?, ?)
    `
    dbRun(sql, [data.student_id,
      data.amount,
      data.payment_date ||
        new Date().toISOString(),
      data.notes || null
    ]);
  },

  async findAll() {
    return dbAll(`SELECT
          payments.*,

          students.first_name,
          students.last_name

        FROM payments

        INNER JOIN students
        ON payments.student_id = students.id

        ORDER BY payment_date DESC
      `)
  },

  async findById(id: number) {
    return dbGet(`
        SELECT
          payments.*,

          students.first_name,
          students.last_name

        FROM payments

        INNER JOIN students
        ON payments.student_id = students.id

        WHERE payments.id = ?
      `, [id])
  },

  async update(
    id: number,
    data: any
  ) {
    return dbRun(`
        UPDATE payments

        SET
          amount = COALESCE(
            ?,
            amount
          ),

          payment_date = COALESCE(
            ?,
            payment_date
          ),

          notes = COALESCE(
            ?,
            notes
          )

        WHERE id = ?
      `, [data.amount,
        data.payment_date,
        data.notes,
        id])
  },

  async delete(id: number) {
    return dbRun(`
        DELETE FROM payments
        WHERE id = ?
      `, [id]);
  },
};