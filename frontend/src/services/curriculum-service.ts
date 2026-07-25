/**
 * Service centralisant toutes les opérations de gestion du contenu d'un cours :
 * modules > chapitres > (leçons | exercices).
 * Un seul endroit à modifier si les routes de l'API changent.
 */
import { apiClient } from "@/lib/api-client";
import type {
  Chapitre,
  CourseModule,
  Exercice,
  ExerciceType,
  Lecon,
  LeconType,
} from "@/types/course";

// ---------- Modules ----------

export interface ModuleInput {
  title: string;
  order?: number;
}

export async function createModule(
  courseId: number,
  input: ModuleInput
): Promise<CourseModule> {
  const { data } = await apiClient.post<CourseModule>(
    `/courses/${courseId}/modules/`,
    input
  );
  return data;
}

export async function updateModule(
  courseId: number,
  moduleId: number,
  input: Partial<ModuleInput>
): Promise<CourseModule> {
  const { data } = await apiClient.put<CourseModule>(
    `/courses/${courseId}/modules/${moduleId}`,
    input
  );
  return data;
}

export async function deleteModule(courseId: number, moduleId: number): Promise<void> {
  await apiClient.delete(`/courses/${courseId}/modules/${moduleId}`);
}

// ---------- Chapitres ----------

export interface ChapitreInput {
  title: string;
  order?: number;
}

export async function createChapitre(
  courseId: number,
  moduleId: number,
  input: ChapitreInput
): Promise<Chapitre> {
  const { data } = await apiClient.post<Chapitre>(
    `/courses/${courseId}/modules/${moduleId}/chapitres/`,
    input
  );
  return data;
}

export async function updateChapitre(
  courseId: number,
  moduleId: number,
  chapitreId: number,
  input: Partial<ChapitreInput>
): Promise<Chapitre> {
  const { data } = await apiClient.put<Chapitre>(
    `/courses/${courseId}/modules/${moduleId}/chapitres/${chapitreId}`,
    input
  );
  return data;
}

export async function deleteChapitre(
  courseId: number,
  moduleId: number,
  chapitreId: number
): Promise<void> {
  await apiClient.delete(
    `/courses/${courseId}/modules/${moduleId}/chapitres/${chapitreId}`
  );
}

// ---------- Leçons ----------

export interface LeconInput {
  title: string;
  type: LeconType;
  content?: string | null;
  order?: number;
}

export async function createLecon(
  courseId: number,
  moduleId: number,
  chapitreId: number,
  input: LeconInput
): Promise<Lecon> {
  const { data } = await apiClient.post<Lecon>(
    `/courses/${courseId}/modules/${moduleId}/chapitres/${chapitreId}/lecons/`,
    input
  );
  return data;
}

export async function updateLecon(
  courseId: number,
  moduleId: number,
  chapitreId: number,
  leconId: number,
  input: Partial<LeconInput>
): Promise<Lecon> {
  const { data } = await apiClient.put<Lecon>(
    `/courses/${courseId}/modules/${moduleId}/chapitres/${chapitreId}/lecons/${leconId}`,
    input
  );
  return data;
}

export async function uploadLeconFile(
  courseId: number,
  moduleId: number,
  chapitreId: number,
  leconId: number,
  file: File
): Promise<Lecon> {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await apiClient.post<Lecon>(
    `/courses/${courseId}/modules/${moduleId}/chapitres/${chapitreId}/lecons/${leconId}/file`,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return data;
}

export async function deleteLecon(
  courseId: number,
  moduleId: number,
  chapitreId: number,
  leconId: number
): Promise<void> {
  await apiClient.delete(
    `/courses/${courseId}/modules/${moduleId}/chapitres/${chapitreId}/lecons/${leconId}`
  );
}

// ---------- Exercices ----------

export interface ExerciceInput {
  title: string;
  type: ExerciceType;
  question: string;
  options?: string[] | null;
  correct_answer?: string | null;
  explanation?: string | null;
  order?: number;
}

export async function createExercice(
  courseId: number,
  moduleId: number,
  chapitreId: number,
  input: ExerciceInput
): Promise<Exercice> {
  const { data } = await apiClient.post<Exercice>(
    `/courses/${courseId}/modules/${moduleId}/chapitres/${chapitreId}/exercices/`,
    input
  );
  return data;
}

export async function updateExercice(
  courseId: number,
  moduleId: number,
  chapitreId: number,
  exerciceId: number,
  input: Partial<ExerciceInput>
): Promise<Exercice> {
  const { data } = await apiClient.put<Exercice>(
    `/courses/${courseId}/modules/${moduleId}/chapitres/${chapitreId}/exercices/${exerciceId}`,
    input
  );
  return data;
}

export async function deleteExercice(
  courseId: number,
  moduleId: number,
  chapitreId: number,
  exerciceId: number
): Promise<void> {
  await apiClient.delete(
    `/courses/${courseId}/modules/${moduleId}/chapitres/${chapitreId}/exercices/${exerciceId}`
  );
}
