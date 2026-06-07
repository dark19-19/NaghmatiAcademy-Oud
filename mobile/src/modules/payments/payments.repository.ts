import { dbRun, dbGet, dbAll } from '../../database/helpers';

export const paymentsRepository = {
  async create(data: any) {
    await dbRun(`
      INSERT INTO payments (
        student_id,
        amount,
        payment_date,
        notes
      )
      VALUES (?, ?, ?, ?)
    `, [
      data.student_id,
      data.amount,
      data.payment_date || new Date().toISOString(),
      data.notes || null,
    ]);

    await dbRun(
      `UPDATE students SET remaining_amount = MAX(0, remaining_amount - ?) WHERE id = ?`,
      [data.amount, data.student_id],
    );
  },

  async createRecordOnly(data: any) {
    await dbRun(`
      INSERT INTO payments (
        student_id,
        amount,
        payment_date,
        notes
      )
      VALUES (?, ?, ?, ?)
    `, [
      data.student_id,
      data.amount,
      data.payment_date || new Date().toISOString(),
      data.notes || null,
    ]);
  },

  async findAll() {
    return dbAll(`SELECT
          payments.*,

          students.name
        FROM payments

        INNER JOIN students
        ON payments.student_id = students.id

        ORDER BY payment_date DESC
      `)
  },

  async findById(id: number) {
    return dbGet<any>(`
        SELECT
          payments.*,

          students.name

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
    const old = await this.findById(id);
    const oldAmount = old?.amount || 0;
    const newAmount = data.amount !== undefined ? data.amount : oldAmount;
    const diff = newAmount - oldAmount;

    await dbRun(`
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
        id]);

    if (diff !== 0 && old?.student_id) {
      await dbRun(
        `UPDATE students SET remaining_amount = MAX(0, remaining_amount - ?) WHERE id = ?`,
        [diff, old.student_id],
      );
    }
  },

  async delete(id: number) {
    const payment = await this.findById(id);

    await dbRun(`
        DELETE FROM payments
        WHERE id = ?
      `, [id]);

    if (payment?.student_id) {
      await dbRun(
        `UPDATE students SET remaining_amount = remaining_amount + ? WHERE id = ?`,
        [payment.amount, payment.student_id],
      );
    }
  },

  async findByMonth(year: number, month: number) {
    const startDate = `${year}-${String(month).padStart(2, "0")}-01`;
    const endDate = month === 12
      ? `${year + 1}-01-01`
      : `${year}-${String(month + 1).padStart(2, "0")}-01`;

    return dbAll(`
      SELECT payments.*, students.name
      FROM payments
      INNER JOIN students ON payments.student_id = students.id
      WHERE payment_date >= ? AND payment_date < ?
      ORDER BY payment_date ASC
    `, [startDate, endDate]);
  },
};