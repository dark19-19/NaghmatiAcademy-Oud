import { paymentsRepository }
from './payments.repository';

export const paymentsService = {
  async create(data: any) {
    return paymentsRepository.create(data);
  },

  async createRecordOnly(data: any) {
    return paymentsRepository.createRecordOnly(data);
  },

  async findAll() {
    return paymentsRepository.findAll();
  },

  async findById(id: number) {
    return paymentsRepository.findById(
      id
    );
  },

  async update(
    id: number,
    data: any
  ) {
    return paymentsRepository.update(
      id,
      data
    );
  },

  async delete(id: number) {
    return paymentsRepository.delete(id);
  },

  async getPaymentsByMonth(year: number, month: number) {
    return paymentsRepository.findByMonth(year, month);
  },
};