import {
  dbAll,
  dbGet,
} from '../../database/helpers';

export async function getStudentsNearFinish() {
  return dbAll(
    `
    SELECT *
    FROM students

    WHERE
      total_lessons - attended_count <= 3

    ORDER BY remaining_lessons ASC
    `
  );
}

export async function getPaymentsThisMonth() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const startDate = `${year}-${String(month).padStart(2, "0")}-01`;
  const endDate =
    month === 12
      ? `${year + 1}-01-01`
      : `${year}-${String(month + 1).padStart(2, "0")}-01`;

  return dbGet(
    `
    SELECT COALESCE(SUM(amount), 0) as total
    FROM payments
    WHERE payment_date >= ? AND payment_date < ?
    `,
    [startDate, endDate],
  );
}

export async function getWeeklyLoad() {
  return dbAll(
    `
    SELECT
      lesson_day,
      COUNT(*) as count

    FROM lessons

    GROUP BY lesson_day
    `
  );
}