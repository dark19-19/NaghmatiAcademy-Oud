import {
  Request,
  Response,
} from 'express';

import * as attendanceService
from './attendance.service';

export async function completeLesson(
  req: Request,
  res: Response
) {
  try {
    const lessonId =
      Number(req.params.id);

    await attendanceService
      .completeLesson(
        lessonId
      );

    return res.json({
      message:
        'Lesson completed successfully',
    });
  } catch (err: any) {
    console.log(err);

    return res.status(400).json({
      message:
        err.message ||
        'Failed to complete lesson',
    });
  }
}

export async function autoCompleteLessons(
  req: Request,
  res: Response
) {
  try {
    await attendanceService
      .autoCompleteTodayLessons();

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
}

export async function getLessonAttendance(
  req: Request,
  res: Response
) {
  try {
    const lessonId =
      Number(req.params.id);

    const attendance =
      await attendanceService
        .getLessonAttendance(
          lessonId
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