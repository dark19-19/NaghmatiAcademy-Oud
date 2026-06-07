import { LessonsService } from "../modules/lessons/lessons.service";
import { LessonsRepository } from "../modules/lessons/lessons.repository";
export async function getLessons() {
  return await LessonsService.getLessons();
}

export async function createLesson(data: any) {
  await LessonsService.createLesson(data);
}

export async function updateLesson(id: number, data: any) {
  await LessonsService.updateLesson(id, data);
}

export async function deleteLesson(id: number) {
  await LessonsService.deleteLesson(id);
}

export async function getTodayLessons() {
  return await LessonsService.getTodayLessons();
}

export async function checkLessonAvailability(
  lesson_day: string,
  lesson_time: string,
  lesson_id?: number,
) {
  const available = await LessonsRepository.checkLessonAvailability(
    lesson_day,
    lesson_time,
    lesson_id,
  );

  return { available };
}
