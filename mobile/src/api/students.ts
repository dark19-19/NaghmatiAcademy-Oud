import { StudentsService } from "../modules/students/students.service";
const studentService = new StudentsService();

export interface LessonScheduleDto {
  lesson_day: string;

  lesson_time: string;

  duration: number;
}
export interface Student {
  id: number;
  first_name: string;

  last_name: string;

  contact_info?: string;

  location?: string;

  nationality?: string;

  total_amount: number;

  total_lessons: number;

  remaining_lessons: number;

  lessons_per_week?: number;
  start_date?: string;

  lesson_schedules?: LessonScheduleDto[];

  paid_amount?: number;
  remaining_amount?: number;
  notes?: string;
}
export interface CreateStudentDto {
  first_name: string;

  last_name: string;

  contact_info?: string;

  location?: string;

  nationality?: string;

  total_amount: number;

  total_lessons: number;

  remaining_lessons: number;

  lessons_per_week?: number;
  start_date?: string;

  lesson_schedules: LessonScheduleDto[];

  notes?: string;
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
export async function getAllStudents(search = "") {
  return await studentService.getAll(search);
}

export async function getStudents(page = 1, limit = 10, search = "") {
  return await studentService.getStudents(page, limit, search);
}

export async function createStudent(data: CreateStudentDto) {
  return await studentService.createStudent(data);
}

export async function markPastLessonsAttended(
  studentId: number,
  startDate: string,
  totalLessons: number,
) {
  return await studentService.markPastLessonsAttended(studentId, startDate, totalLessons);
}

export async function updateStudent(
  id: number,
  data: Partial<CreateStudentDto>,
) {
  return await studentService.updateStudent(id, data);
}

export async function deleteStudent(id: number) {
  return await studentService.deleteStudent(id);
}

export async function getStudentLessons(studentId: number) {
  return await studentService.getStudentLessons(studentId);
}

export async function getStudentAttendance(studentId: number) {
  return await studentService.getStudentAttendance(studentId);
}

export async function getStudentPayments(studentId: number) {
  return await studentService.getStudentPayments(studentId);
}
