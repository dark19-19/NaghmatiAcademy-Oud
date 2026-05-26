import * as dashboardRepository from "./dashboard.repository";

export async function getDashboard() {
  const [financial, nearFinish, completedToday, weeklyLoad] = await Promise.all(
    [
      dashboardRepository.getFinancialSummary(),

      dashboardRepository.getStudentsNearFinish(),

      dashboardRepository.getCompletedLessonsToday(),

      dashboardRepository.getWeeklyLoad(),
    ],
  );

  const financialSummary = financial as {
    total_amount: number;
    total_paid: number;
  } | null;
  const completedSummary = completedToday as { count: number } | null;

  return {
    financial: {
      total_amount: financialSummary?.total_amount || 0,

      total_paid: financialSummary?.total_paid || 0,

      remaining:
        (financialSummary?.total_amount || 0) -
        (financialSummary?.total_paid || 0),
    },

    nearFinish,

    completedToday: completedSummary?.count || 0,

    weeklyLoad,
  };
}
