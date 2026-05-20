export type LessonStatus =
  | 'scheduled'
  | 'completed'
  | 'cancelled';

export interface Lesson {
  id: number;

  student_id: number;

  lesson_datetime: string;

  duration: number;

  status: LessonStatus;

  notes?: string | null;

  created_at: string;

  updated_at: string;
}

export interface CreateLessonDTO {
  student_id: number;
  lesson_datetime: string;
  duration: number;
  notes?: string;
}

export interface UpdateLessonDTO {
  lesson_datetime?: string;
  duration?: number;
  status?: LessonStatus;
  notes?: string;
}