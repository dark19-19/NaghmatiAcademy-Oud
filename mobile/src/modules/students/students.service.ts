import { StudentsRepository } from "./students.repository";
import { CreateStudentDto, UpdateStudentDto } from "./students.types";
import { createStudentSchema } from "./students.validation";
import { LessonsRepository } from "../lessons/lessons.repository";

export class StudentsService {
  private studentsRepository: StudentsRepository;

  constructor() {
    this.studentsRepository = new StudentsRepository();
  }

  async createStudent(data: CreateStudentDto): Promise<number> {
    const validatedData = createStudentSchema.parse(data);

    const scheduleSet = new Set<string>();

    for (const lesson of validatedData.lesson_schedules) {
      const key = `${lesson.lesson_day}:${lesson.lesson_time}`;

      if (scheduleSet.has(key)) {
        throw new Error(
          `Duplicate schedule: ${lesson.lesson_day} ${lesson.lesson_time}`,
        );
      }

      scheduleSet.add(key);

      const available = await LessonsRepository.checkLessonAvailability(
        lesson.lesson_day,
        lesson.lesson_time,
      );

      if (!available) {
        throw new Error(
          `Lesson already reserved: ${lesson.lesson_day} ${lesson.lesson_time}`,
        );
      }
    }

    return this.studentsRepository.create(validatedData);
  }

  async getStudents(
    page: number,
    limit: number,
    search?: string,
  ): Promise<any> {
    return this.studentsRepository.findAll(page, limit, search);
  }

  async getStudentById(id: number): Promise<any> {
    return this.studentsRepository.findById(id);
  }

  async updateStudent(id: number, data: UpdateStudentDto): Promise<void> {
    const student = await this.studentsRepository.findById(id);

    if (!student) {
      throw new Error("Student not found");
    }

    await this.studentsRepository.update(id, data);
  }

  async deleteStudent(id: number): Promise<void> {
    const student = await this.studentsRepository.findById(id);

    if (!student) {
      throw new Error("Student not found");
    }

    await this.studentsRepository.deleteStudentWithEverything(id);
  }

  async getStudentLessons(studentId: number) {
    return this.studentsRepository.getStudentLessons(studentId);
  }
  async renew(studentId: number) {
    return this.studentsRepository.renew(studentId);
  }

  async incrementAttendedCount(studentId: number) {
    return this.studentsRepository.incrementAttendedCount(studentId);
  }
  async decrementAttendedCount(studentId: number) {
    return this.studentsRepository.decrementAttendedCount(studentId);
  }
  async getStudentPayments(studentId: number) {
    return this.studentsRepository.getStudentPayments(studentId);
  }
  async getAll(search: string) {
    return this.studentsRepository.getAll(search);
  }
}
