import { apiClient } from "@/lib/api-client";

export interface StudentInfo {
  id: number;
  full_name: string | null;
  email: string;
}

export interface CourseMini {
  id: number;
  title: string;
  is_published: boolean;
}

export interface TeacherEnrollment {
  id: number;
  student_id: number;
  course_id: number;
  enrolled_at: string;
  student: StudentInfo;
  course: CourseMini;
}

/** Inscriptions de l'étudiant connecté. */
export async function listMyEnrollments() {
  const { data } = await apiClient.get("/enrollments/");
  return data;
}

/** Tous les étudiants inscrits aux cours de l'enseignant connecté. */
export async function listTeacherEnrollments(): Promise<TeacherEnrollment[]> {
  const { data } = await apiClient.get<TeacherEnrollment[]>("/enrollments/teacher");
  return data;
}

/** L'étudiant s'inscrit à un cours. */
export async function enrollToCourse(courseId: number): Promise<void> {
  await apiClient.post(`/enrollments/${courseId}`);
}

/** L'étudiant se désinscrit d'un cours. */
export async function unenrollFromCourse(courseId: number): Promise<void> {
  await apiClient.delete(`/enrollments/${courseId}`);
}
