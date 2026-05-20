import { Router } from 'express';
import { LessonsController } from './lessons.controller';
import { validate } from '../../middleware/validate';
import {
  createLessonSchema,
  updateLessonSchema,
} from './lessons.validation';

const router = Router();

router.get('/today', LessonsController.getTodayLessons);
router.patch(
  '/auto-complete',
  LessonsController.autoCompleteLessons
);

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


export default router;