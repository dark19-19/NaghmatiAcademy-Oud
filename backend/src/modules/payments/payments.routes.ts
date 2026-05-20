import { Router } from 'express';

import { paymentsController }
from './payments.controller';

const router = Router();

router.get(
  '/',
  paymentsController.findAll
);

router.get(
  '/:id',
  paymentsController.findById
);

router.post(
  '/',
  paymentsController.create
);

router.patch(
  '/:id',
  paymentsController.update
);

router.delete(
  '/:id',
  paymentsController.delete
);

export default router;