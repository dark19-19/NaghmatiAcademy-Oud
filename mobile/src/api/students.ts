import { api } from "./client";

export interface Student {
  id: number;

  first_name: string;
  last_name: string;

  contact_info?: string;
  location?: string;
  nationality?: string;

  total_amount: number;

  start_date?: string;

  lessons_per_week?: number;

  notes?: string;

  created_at: string;
  updated_at: string;
}

export interface CreateStudentDTO {
  first_name: string;
  last_name: string;

  contact_info?: string;
  location?: string;
  nationality?: string;

  total_amount: number;

  start_date?: string;

  lessons_per_week?: number;

  notes?: string;
}
export async function getAllStudents(search = "") {
  const response = await api.get<Student[]>("/students/all", {
    params: {
      search,
    },
  });
  return response.data;
}

export async function getStudents(page = 1, limit = 10, search = "") {
  const response = await api.get<Student[]>("/students", {
    params: {
      page,
      limit,
      search,
    },
  });

  return response.data;
}

export async function createStudent(data: CreateStudentDTO) {
  const response = await api.post("/students", data);

  return response.data;
}

export async function updateStudent(
  id: number,
  data: Partial<CreateStudentDTO>,
) {
  const response = await api.patch(`/students/${id}`, data);

  return response.data;
}

export async function deleteStudent(id: number) {
  const response = await api.delete(`/students/${id}`);

  return response.data;
}

export async function getStudentLessons(studentId: number) {
  const res = await api.get(`/students/${studentId}/lessons`);

  return res.data;
}

export async function getStudentAttendance(studentId: number) {
  const res = await api.get(`/students/${studentId}/attendance`);

  return res.data;
}

export async function getStudentPayments(studentId: number) {
  const res = await api.get(`/students/${studentId}/payments`);

  return res.data;
}
