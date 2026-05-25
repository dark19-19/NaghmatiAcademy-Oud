import { Request, Response } from 'express';

import { StudentsService } from './students.service';

const studentsService = new StudentsService();

export class StudentsController {
  async create(req: Request, res: Response) {
    try {
      await studentsService.createStudent(req.body);

      return res.status(201).json({
        message: 'Student created successfully',
      });
    } catch (error: any) {
      return res.status(400).json({
        message: error.message,
      });
    }
  }

  async findAll(req: Request, res: Response) {
    try {
      const page = Number(req.query.page) || 1;

      const limit =
        Number(req.query.limit) || 10;

      const search =
        req.query.search?.toString();

      const students =
        await studentsService.getStudents(
          page,
          limit,
          search
        );

      return res.json(students);
    } catch (error: any) {
      return res.status(500).json({
        message: error.message,
      });
    }
  }

  async findById(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);

      const student =
        await studentsService.getStudentById(id);

      if (!student) {
        return res.status(404).json({
          message: 'Student not found',
        });
      }

      return res.json(student);
    } catch (error: any) {
      return res.status(500).json({
        message: error.message,
      });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);

      await studentsService.updateStudent(
        id,
        req.body
      );

      return res.json({
        message: 'Student updated successfully',
      });
    } catch (error: any) {
      return res.status(400).json({
        message: error.message,
      });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);

      await studentsService.deleteStudent(id);

      return res.json({
        message: 'Student deleted successfully',
      });
    } catch (error: any) {
      return res.status(400).json({
        message: error.message,
      });
    }
  }

   async  getStudentLessons(
  req: Request,
  res: Response
) {
  try {
    const studentId =
      Number(req.params.id);

    const lessons =
      await studentsService
        .getStudentLessons(
          studentId
        );

    return res.json({
      lessons,
    });
  } catch (err) {
    console.log(err);

    return res.status(500).json({
      message:
        'Failed to fetch lessons',
    });
  }
}

 async  getStudentAttendance(
  req: Request,
  res: Response
) {
  try {
    const studentId =
      Number(req.params.id);

    const attendance =
      await studentsService
        .getStudentAttendance(
          studentId
        );

    return res.json({
      attendance,
    });
  } catch (err) {
    console.log(err);

    return res.status(500).json({
      message:
        'Failed to fetch attendance',
    });
  }
}
 async getStudentPayments(
  req: Request,
  res: Response
) {
  try {
    const studentId =
      Number(req.params.id);

    const payments =
      await studentsService
        .getStudentPayments(
          studentId
        );

    return res.json({
      payments,
    });
  } catch (err) {
    console.log(err);

    return res.status(500).json({
      message:
        'Failed to fetch payments',
    });
  }
}
async getAll(req: Request, res: Response) {
  try {
    const search = req.query.search?.toString()
    const students =  await studentsService.getAll(search);
    return res.status(200).json(students)
  } catch (err) {
    console.log(err)
    return res.status(500).json({
      message: "Failed to fetch students"
    })
  }
}
}