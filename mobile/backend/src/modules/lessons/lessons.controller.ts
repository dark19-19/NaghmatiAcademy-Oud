import { Request, Response } from 'express';
import { LessonsService } from './lessons.service';
import { LessonsRepository } from './lessons.repository';

export const LessonsController = {
  async create(req: Request, res: Response) {
    const id = await LessonsService.createLesson(req.body);
    res.json({ id });
  },

  async getAll(req: Request, res: Response) {
    const data = await LessonsService.getLessons();
    res.json(data);
  },

  async update(req: Request, res: Response) {
    await LessonsService.updateLesson(
      Number(req.params.id),
      req.body
    );

    res.json({ success: true });
  },

  async remove(req: Request, res: Response) {
    await LessonsService.deleteLesson(
      Number(req.params.id)
    );

    res.json({ success: true });
  },
  async autoCompleteLessons(
  req: Request,
  res: Response
) {
  try {
    await LessonsService.autoCompleteLessons();

    return res.json({
      success: true,
    });
  } catch (err) {
    console.log(err);

    return res.status(500).json({
      message:
        'Failed to auto complete lessons',
    });
  }
},

async getTodayLessons(
  req: Request,
  res: Response
) {
  try {
    const lessons =
      await LessonsService
        .getTodayLessons();

    return res.json({
      lessons,
    });
  } catch (err) {
    console.log(err);

    return res.status(500).json({
      message:
        'Failed to fetch today lessons',
    });
  }
},
 async checkAvailability(
  req: Request,
  res: Response
) {
  try {
    const {
      lesson_day,
      lesson_time,
    } = req.query;

    const available =
      await LessonsRepository
        .checkLessonAvailability(
          String(lesson_day),
          String(lesson_time)
        );

    return res.json({
      available,
    });
  } catch (err) {
    return res
      .status(500)
      .json({
        message:
          'Server error',
      });
  }
}
};