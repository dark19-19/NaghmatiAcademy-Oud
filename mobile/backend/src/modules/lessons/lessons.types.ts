export interface CreateLessonDto {
  student_id: number;

  lesson_day: string;

  lesson_time: string;

  duration: number;

  notes?: string;
}

export interface UpdateLessonDto {
  lesson_day?: string;

  lesson_time?: string;

  duration?: number;

  notes?: string;
}