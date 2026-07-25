import { apiClient } from "@/lib/api-client";
import type { Course, CourseFull } from "@/types/course";

export interface CreateCourseInput {
  title: string;
  description?: string;
}

export interface UpdateCourseInput {
  title?: string;
  description?: string;
  is_published?: boolean;
}

/** Cours créés par l'enseignant connecté. */
export async function listMyCourses(): Promise<Course[]> {
  const { data } = await apiClient.get<Course[]>("/courses/mine");
  return data;
}

/** Catalogue public des cours publiés. */
export async function listPublishedCourses(): Promise<Course[]> {
  const { data } = await apiClient.get<Course[]>("/courses/");
  return data;
}

/** Détail complet (modules > chapitres > leçons) d'un cours. */
export async function getCourseDetail(courseId: number): Promise<CourseFull> {
  const { data } = await apiClient.get<CourseFull>(`/courses/${courseId}`);
  return data;
}

/** Création d'un nouveau cours (l'image de couverture s'ajoute ensuite). */
export async function createCourse(input: CreateCourseInput): Promise<Course> {
  const { data } = await apiClient.post<Course>("/courses/", input);
  return data;
}

/** Mise à jour partielle d'un cours (titre, description, publication…). */
export async function updateCourse(courseId: number, input: UpdateCourseInput): Promise<Course> {
  const { data } = await apiClient.put<Course>(`/courses/${courseId}`, input);
  return data;
}
