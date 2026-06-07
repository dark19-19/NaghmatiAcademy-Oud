export interface LessonScheduleDto {
  lesson_day: string;

  lesson_time: string;

  duration: number;
}

export interface CreateStudentDto {
  name: string;

  location?: string;

  total_amount: number;

  total_lessons: number;

  remaining_lessons: number;

  remaining_amount?: number;

  start_date?: string;

  notes?: string;

  is_temporary?: number;

  lesson_schedules: LessonScheduleDto[];
}

export interface UpdateStudentDto {
  name?: string;

  location?: string;

  total_amount?: number;

  total_lessons?: number;

  remaining_lessons?: number;
  start_date?: string;
  notes?: string;
}
