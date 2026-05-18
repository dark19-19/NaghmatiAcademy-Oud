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

  is_active: number;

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

export interface UpdateStudentDTO {
  first_name?: string;
  last_name?: string;

  contact_info?: string;
  location?: string;
  nationality?: string;

  total_amount?: number;

  start_date?: string;

  lessons_per_week?: number;

  notes?: string;
}