import { Router } from 'express';

import { StudentsController } from './students.controller';

const router = Router();

const studentsController =
  new StudentsController();

  router.get('/all', studentsController.getAll)

  router.get(
  '/:id/lessons',
  studentsController.getStudentLessons
);

router.get(
  '/:id/attendance',
  studentsController.getStudentAttendance
);
router.get(
  '/:id/payments',
  studentsController.getStudentPayments
);

router.post('/', studentsController.create);

router.get('/', studentsController.findAll);

router.get('/:id', studentsController.findById);

router.patch('/:id', studentsController.update);

router.delete('/:id', studentsController.delete);

export default router;