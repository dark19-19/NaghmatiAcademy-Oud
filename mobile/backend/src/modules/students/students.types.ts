export interface LessonScheduleDto {
  lesson_day: string;

  lesson_time: string;

  duration: number;
}

export interface CreateStudentDto {
  first_name: string;

  last_name: string;

  contact_info: string;

  location?: string;

  nationality?: string;

  total_amount: number;

  total_lessons: number;

  remaining_lessons: number;

  lessons_per_week?: number;
  start_date: string;

  lesson_schedules:
    LessonScheduleDto[];
}

export interface UpdateStudentDto {
  first_name?: string;

  last_name?: string;

  contact_info?: string;

  location?: string;

  nationality?: string;

  total_amount?: number;

  total_lessons?: number;

  remaining_lessons?: number;
  lessons_per_week?: number;
  start_date?: string;
}