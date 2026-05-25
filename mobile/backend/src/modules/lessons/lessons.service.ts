import { LessonsRepository } from './lessons.repository';
import { CreateLessonDto, UpdateLessonDto } from './lessons.types';
import { getCurrentDay }
from '../../utils/getCurrentDay';

export const LessonsService = {

  async createLesson(data: CreateLessonDto) {
    const available = await LessonsRepository.checkLessonAvailability(
    data.lesson_day,
    data.lesson_time
  );

if (!available) {
  throw new Error(
    'Lesson already reserved'
  );
}
    return LessonsRepository.create(data);
  },

  async getLessons() {
    return LessonsRepository.findAll();
  },

  async getLessonById(id: number) {
    return LessonsRepository.findById(id);
  },

  async updateLesson(id: number, data: UpdateLessonDto) {
    return LessonsRepository.update(id, data);
  },

  async deleteLesson(id: number) {
    return LessonsRepository.delete(id);
  },

  async syncLessonStatus() {
    const lessons = await LessonsRepository.findScheduled();

    const now = new Date();

    for (const lesson of lessons) {
      const start = new Date(lesson.lesson_datetime);

      const end = new Date(start);
      end.setMinutes(end.getMinutes() + lesson.duration);

      if (now >= end) {
        await LessonsRepository.update(lesson.id, {
          status: 'completed',
        });
      }
    }
  },
 async  autoCompleteLessons() {
  return LessonsRepository
    .autoCompleteLessons();
},

async getTodayLessons() {
  const currentDay =
    getCurrentDay();

  return LessonsRepository.getTodayLessons(
    currentDay
  );
}
};