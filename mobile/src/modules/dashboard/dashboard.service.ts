import * as dashboardRepository from "./dashboard.repository";

export async function getDashboard() {
  const [thisMonthPayments, nearFinish, weeklyLoad] = await Promise.all([
    dashboardRepository.getPaymentsThisMonth(),
    dashboardRepository.getStudentsNearFinish(),
    dashboardRepository.getWeeklyLoad(),
  ]);

  const paymentsResult = thisMonthPayments as { total: number } | null;

  return {
    thisMonthPayments: paymentsResult?.total || 0,
    nearFinish,
    weeklyLoad,
  };
}
