import { StudentsRepository } from './students.repository';

import {
  CreateStudentDTO,
  Student,
  UpdateStudentDTO,
} from './students.types';

import {
  createStudentSchema,
  updateStudentSchema,
} from './students.validation';

export class StudentsService {
  private studentsRepository: StudentsRepository;

  constructor() {
    this.studentsRepository =
      new StudentsRepository();
  }

  async createStudent(
    data: CreateStudentDTO
  ): Promise<void> {
    const validatedData =
      createStudentSchema.parse(data);

    await this.studentsRepository.create(
      validatedData
    );
  }

  async getStudents(
    page: number,
    limit: number,
    search?: string
  ): Promise<Student[]> {
    return this.studentsRepository.findAll(
      page,
      limit,
      search
    );
  }

  async getStudentById(
    id: number
  ): Promise<Student | undefined> {
    return this.studentsRepository.findById(id);
  }

  async updateStudent(
    id: number,
    data: UpdateStudentDTO
  ): Promise<void> {
    const validatedData =
      updateStudentSchema.parse(data);

    const student =
      await this.studentsRepository.findById(id);

    if (!student) {
      throw new Error('Student not found');
    }

    await this.studentsRepository.update(
      id,
      validatedData
    );
  }

  async deleteStudent(id: number): Promise<void> {
    const student =
      await this.studentsRepository.findById(id);

    if (!student) {
      throw new Error('Student not found');
    }

    await this.studentsRepository.deleteStudentWithEverything(id);
  }
}