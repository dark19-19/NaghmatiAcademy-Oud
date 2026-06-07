import { StudentsService } from "../modules/students/students.service";
const studentService = new StudentsService();

export interface LessonScheduleDto {
  lesson_day: string;

  lesson_time: string;

  duration: number;
}
export interface Student {
  id: number;
  name: string;
  location?: string;
  total_amount: number;
  total_lessons: number;
  remaining_lessons: number;
  attended_count: number;
  start_date?: string;
  lesson_schedules?: LessonScheduleDto[];
  paid_amount?: number;
  remaining_amount?: number;
  is_temporary?: number;
  notes?: string;
}
export interface CreateStudentDto {
  name: string;
  location?: string;
  total_amount: number;
  total_lessons: number;
  remaining_lessons: number;
  remaining_amount?: number;
  start_date?: string;
  is_temporary?: number;
  lesson_schedules: LessonScheduleDto[];
  notes?: string;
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
export async function getStudentById(id: number) {
  return await studentService.getStudentById(id);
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

export async function getStudentPayments(studentId: number) {
  return await studentService.getStudentPayments(studentId);
}

export async function renewStudent(studentId: number) {
  return await studentService.renew(studentId);
}

export async function incrementAttendedCount(studentId: number) {
  return await studentService.incrementAttendedCount(studentId);
}

export async function decrementAttendedCount(studentId: number) {
  return await studentService.decrementAttendedCount(studentId);
}
