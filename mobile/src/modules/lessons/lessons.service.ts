import { LessonsRepository } from "./lessons.repository";
import { CreateLessonDto, UpdateLessonDto } from "./lessons.types";
import * as AttendanceService from "./attendance.service";
import { getCurrentDay } from "../../utils/getCurrentDay";

export const LessonsService = {
  async createLesson(data: CreateLessonDto) {
    const available = await LessonsRepository.checkLessonAvailability(
      data.lesson_day,
      data.lesson_time,
    );

    if (!available) {
      throw new Error("Lesson already reserved");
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
    if (data.lesson_day && data.lesson_time) {
      const available = await LessonsRepository.checkLessonAvailability(
        data.lesson_day,
        data.lesson_time,
        id,
      );

      if (!available) {
        throw new Error("Lesson already reserved");
      }
    }

    return LessonsRepository.update(id, data);
  },

  async deleteLesson(id: number) {
    return LessonsRepository.delete(id);
  },

  async syncLessonStatus() {
    // This method is a placeholder and currently unused.
    // A future implementation can evaluate lessons by day/time and deactivate them.
    const lessons = (await LessonsRepository.findScheduled()) as any[];

    return lessons;
  },
  async autoCompleteLessons() {
    return AttendanceService.autoCompleteTodayLessons();
  },

  async getTodayLessons() {
    const currentDay = getCurrentDay();

    return LessonsRepository.getTodayLessons(currentDay);
  },
};
