import { apiClient } from "@/lib/api-client";

interface CourseProgressResponse {
  completed_lecon_ids: number[];
}

/** Leçons terminées par l'étudiant connecté, dans ce cours. */
export async function getCourseProgress(courseId: number): Promise<number[]> {
  const { data } = await apiClient.get<CourseProgressResponse>(
    `/progress/courses/${courseId}`
  );
  return data.completed_lecon_ids;
}

/** Marque (ou démarque) une leçon comme terminée. Persisté côté serveur. */
export async function setLeconCompletion(leconId: number, completed: boolean): Promise<void> {
  await apiClient.put(`/progress/lecons/${leconId}`, { completed });
}
