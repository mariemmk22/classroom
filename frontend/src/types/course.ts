export type LeconType = "text" | "video" | "document";
export type ExerciceType = "qcm" | "vrai_faux" | "ouverte";

export interface Lecon {
  id: number;
  title: string;
  type: LeconType;
  content: string | null;
  order: number;
  chapitre_id: number;
  file_path: string | null;
}

export interface Exercice {
  id: number;
  title: string;
  type: ExerciceType;
  question: string;
  options: string[] | null;
  correct_answer: string | null;
  explanation: string | null;
  order: number;
  chapitre_id: number;
}

export interface Chapitre {
  id: number;
  title: string;
  order: number;
  module_id: number;
  lecons?: Lecon[];
  exercices?: Exercice[];
}

export interface CourseModule {
  id: number;
  title: string;
  order: number;
  course_id: number;
  chapitres?: Chapitre[];
}

export interface TeacherInfo {
  id: number;
  full_name: string | null;
  email: string;
}

export interface Course {
  id: number;
  title: string;
  description: string | null;
  is_published: boolean;
  cover_image_path: string | null;
  /** URL directe MinIO (bucket public), calculée par le backend. Utiliser cette valeur plutôt que cover_image_path. */
  cover_image_url: string | null;
  teacher_id: number;
  created_at: string;
  updated_at: string;
}

export interface CourseDetailed extends Course {
  modules: CourseModule[];
}

export interface CourseFull extends Course {
  teacher: TeacherInfo;
  modules: CourseModule[];
}

/** Compte le nombre total de leçons dans un cours (tous modules/chapitres confondus). */
export function countLecons(modules: CourseModule[] | undefined): number {
  if (!modules) return 0;
  return modules.reduce(
    (total, mod) =>
      total +
      (mod.chapitres?.reduce((sub, ch) => sub + (ch.lecons?.length ?? 0), 0) ?? 0),
    0
  );
}

export function countChapitres(modules: CourseModule[] | undefined): number {
  if (!modules) return 0;
  return modules.reduce((total, mod) => total + (mod.chapitres?.length ?? 0), 0);
}

/** Compte le nombre total d'exercices dans un cours (tous modules/chapitres confondus). */
export function countExercices(modules: CourseModule[] | undefined): number {
  if (!modules) return 0;
  return modules.reduce(
    (total, mod) =>
      total +
      (mod.chapitres?.reduce((sub, ch) => sub + (ch.exercices?.length ?? 0), 0) ?? 0),
    0
  );
}
