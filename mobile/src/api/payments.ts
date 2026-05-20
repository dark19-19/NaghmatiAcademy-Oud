import { api } from './client';

export async function getPayments() {
  const res = await api.get(
    `/payments`
  );

  return res.data;
}

export async function createPayment(
  data: any
) {
  const res = await api.post(
    `/payments`,
    data
  );

  return res.data;
}

export async function updatePayment(
  id: number,
  data: any
) {
  const res = await api.patch(
    `/payments/${id}`,
    data
  );

  return res.data;
}

export async function deletePayment(
  id: number
) {
  const res = await api.delete(
    `/payments/${id}`
  );

  return res.data;
}