import * as dashboardRepository
from './dashboard.repository';

export async function getDashboard() {
  const [
    financial,
    nearFinish,
    completedToday,
    weeklyLoad,
  ] = await Promise.all([
    dashboardRepository
      .getFinancialSummary(),

    dashboardRepository
      .getStudentsNearFinish(),

    dashboardRepository
      .getCompletedLessonsToday(),

    dashboardRepository
      .getWeeklyLoad(),
  ]);

  return {
    financial: {
      total_amount:
        financial?.total_amount || 0,

      total_paid:
        financial?.total_paid || 0,

      remaining:
        (
          financial?.total_amount || 0
        ) -
        (
          financial?.total_paid || 0
        ),
    },

    nearFinish,

    completedToday:
      completedToday?.count || 0,

    weeklyLoad,
  };
}