import { paymentsService } from "../modules/payments/payments.service";
export async function getPayments() {
  return await paymentsService.findAll()
}

export async function createPayment(data: any) {
  return await paymentsService.create(data)
}

export async function createPaymentRecord(data: any) {
  return await paymentsService.createRecordOnly(data)
}

export async function updatePayment(id: number, data: any) {
  return await paymentsService.update(id, data)
}

export async function deletePayment(id: number) {
  return await paymentsService.delete(id)
}

export async function getPaymentsByMonth(year: number, month: number) {
  return await paymentsService.getPaymentsByMonth(year, month)
}
