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

  async markPastLessonsAttended(
    studentId: number,
    startDate: string,
    totalLessons: number,
  ): Promise<void> {
    const lessons = await this.studentsRepository.getStudentLessons(studentId);

    const dayMap: Record<string, number> = {
      sunday: 0, monday: 1, tuesday: 2, wednesday: 3,
      thursday: 4, friday: 5, saturday: 6,
    };

    const start = new Date(startDate + "T00:00:00");
    const today = new Date();

    const getMonday = (date: Date): Date => {
      const d = new Date(date);
      const day = d.getDay();
      const diff = d.getDate() - day + (day === 0 ? -6 : 1);
      d.setDate(diff);
      d.setHours(0, 0, 0, 0);
      return d;
    };

    let currentMonday = getMonday(start);
    const todayMonday = getMonday(today);

    let occurredCount = 0;

    while (currentMonday <= todayMonday) {
      const weekStartStr = currentMonday.toISOString().split("T")[0];

      for (const lesson of lessons as any[]) {
        const targetDay = dayMap[lesson.lesson_day.toLowerCase()];
        const dayOffset = (targetDay + 6) % 7;
        const lessonDate = new Date(currentMonday);
        lessonDate.setDate(currentMonday.getDate() + dayOffset);

        const [timePart, period] = lesson.lesson_time.split(" ");
        const [hours, minutes] = timePart.split(":");
        let hour = parseInt(hours);
        if (period === "PM" && hour !== 12) hour += 12;
        if (period === "AM" && hour === 12) hour = 0;
        lessonDate.setHours(hour, parseInt(minutes), 0, 0);

        if (lessonDate >= start && lessonDate <= today) {
          await this.studentsRepository.createAttendance(
            lesson.id,
            weekStartStr,
            lessonDate.toISOString(),
          );
          occurredCount++;
        }
      }

      currentMonday.setDate(currentMonday.getDate() + 7);
    }

    const remaining = totalLessons - occurredCount;
    await this.studentsRepository.updateRemainingLessons(studentId, Math.max(0, remaining));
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
  async getStudentAttendance(studentId: number) {
    return this.studentsRepository.getStudentAttendance(studentId);
  }
  async getStudentPayments(studentId: number) {
    return this.studentsRepository.getStudentPayments(studentId);
  }
  async getAll(search: string) {
    return this.studentsRepository.getAll(search);
  }
}
