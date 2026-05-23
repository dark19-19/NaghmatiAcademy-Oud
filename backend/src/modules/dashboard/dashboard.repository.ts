import {
  dbAll,
  dbGet,
} from '../../database/helpers/sqlite';

export async function getFinancialSummary() {
  return dbGet(
    `
    SELECT
      COALESCE(
        SUM(total_amount),
        0
      ) as total_amount,

      COALESCE(
        (
          SELECT SUM(amount)
          FROM payments
        ),
        0
      ) as total_paid
    FROM students
    `
  );
}

export async function getStudentsNearFinish() {
  return dbAll(
    `
    SELECT *
    FROM students

    WHERE
      remaining_lessons IS NOT NULL
      AND remaining_lessons <= 3 AND remaining_lessons > 0

    ORDER BY remaining_lessons ASC
    `
  );
}

export async function getCompletedLessonsToday() {
  return dbGet(
    `
    SELECT COUNT(*) as count

    FROM lesson_attendance

    WHERE DATE(completed_at) =
      DATE('now')
    `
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