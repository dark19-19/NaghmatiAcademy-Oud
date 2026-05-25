import {
  Request,
  Response,
} from 'express';

import { paymentsService }
from './payments.service';

import {
  createPaymentSchema,
  updatePaymentSchema,
} from './payments.validation';

export const paymentsController = {
  async create(
    req: Request,
    res: Response
  ) {
    try {
      const data =
        createPaymentSchema.parse(
          req.body
        );

      const payment =
        await paymentsService.create(
          data
        );

      return res.status(201).json({
        payment,
      });
    } catch (err: any) {
      return res.status(400).json({
        message: err.message,
      });
    }
  },

  async findAll(
    req: Request,
    res: Response
  ) {
    try {
      const payments =
        await paymentsService.findAll();

      return res.json({
        payments,
      });
    } catch (err) {
      return res.status(500).json({
        message:
          'Failed to fetch payments',
      });
    }
  },

  async findById(
    req: Request,
    res: Response
  ) {
    try {
      const payment =
        await paymentsService.findById(
          Number(req.params.id)
        );

      return res.json({
        payment,
      });
    } catch (err) {
      return res.status(500).json({
        message:
          'Failed to fetch payment',
      });
    }
  },

  async update(
    req: Request,
    res: Response
  ) {
    try {
      const data =
        updatePaymentSchema.parse(
          req.body
        );

      const payment =
        await paymentsService.update(
          Number(req.params.id),
          data
        );

      return res.json({
        payment,
      });
    } catch (err: any) {
      return res.status(400).json({
        message: err.message,
      });
    }
  },

  async delete(
    req: Request,
    res: Response
  ) {
    try {
      await paymentsService.delete(
        Number(req.params.id)
      );

      return res.json({
        success: true,
      });
    } catch (err) {
      return res.status(500).json({
        message:
          'Failed to delete payment',
      });
    }
  },
};