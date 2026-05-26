import * as dashboardService from '../modules/dashboard/dashboard.service'

export async function getDashboard() {
  return await dashboardService.getDashboard()
}