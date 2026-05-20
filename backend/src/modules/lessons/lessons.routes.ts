import { Router } from 'express';
import { LessonsController } from './lessons.controller';
import { validate } from '../../middleware/validate';
import {
  createLessonSchema,
  updateLessonSchema,
} from './lessons.validation';

const router = Router();

router.post(
  '/',
  validate(createLessonSchema),
  LessonsController.create
);

router.get('/', LessonsController.getAll);

router.patch(
  '/:id',
  validate(updateLessonSchema),
  LessonsController.update
);

router.delete('/:id', LessonsController.remove);

router.patch(
  '/auto-complete',
  LessonsController.autoCompleteLessons
);

export default router;