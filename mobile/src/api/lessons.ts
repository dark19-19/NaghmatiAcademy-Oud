import { api } from './client';



export async function getLessons() {
  const res = await api.get(`/lessons`);
  return res.data;
}

export async function createLesson(data: any) {
  const res = await api.post(`/lessons`, data);
  return res.data;
}

export async function updateLesson(
  id: number,
  data: any
) {
  const res = await api.patch(
    `/lessons/${id}`,
    data
  );

  return res.data;
}

export async function deleteLesson(
  id: number
) {
  const res = await api.delete(
    `/lessons/${id}`
  );

  return res.data;
}

export async function autoCompleteLessons() {
  const res = await api.patch(
    `/lessons/auto-complete`
  );

  return res.data;
}

export async function getTodayLessons() {
  const res = await api.get(
    `/lessons/today`
  );
  return res.data;
}

export async function completeLesson(id: number) {
  const res = await api.post(
    `/lessons/complete/${id}`
  );
  return res.data;
}

export async function getLessonAttendance(
  lessonId: number
) {
  const res =
    await api.get(
      `/lessons/attendance/${lessonId}`
    );

  return res.data;
}

export async function checkLessonAvailability(
  lesson_day: string,
  lesson_time: string
) {
  const res =
    await api.get(
      '/lessons/availability',
      {
        params: {
          lesson_day,
          lesson_time,
        },
      }
    );

  return res.data;
}