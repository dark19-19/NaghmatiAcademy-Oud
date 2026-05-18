import { Router } from 'express';

import { StudentsController } from './students.controller';

const router = Router();

const studentsController =
  new StudentsController();

router.post('/', studentsController.create);

router.get('/', studentsController.findAll);

router.get('/:id', studentsController.findById);

router.patch('/:id', studentsController.update);

router.delete('/:id', studentsController.delete);

export default router;