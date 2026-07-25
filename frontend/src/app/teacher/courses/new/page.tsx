"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { IconChevronRight, IconGraduationCap } from "@/components/ui/icons";
import * as courseService from "@/services/course-service";

export default function NewCoursePage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const titleError =
    title.length > 0 && title.length < 3
      ? "Le titre doit contenir au moins 3 caractères."
      : null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (title.trim().length < 3) {
      setError("Le titre doit contenir au moins 3 caractères.");
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      const course = await courseService.createCourse({
        title: title.trim(),
        description: description.trim() || undefined,
      });
      router.push(`/teacher/courses/${course.id}`);
    } catch {
      setError("Impossible de créer le cours. Réessayez.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <nav className="flex items-center gap-1.5 text-sm text-gray-400">
        <Link href="/teacher" className="hover:text-gray-600">
          Tableau de bord
        </Link>
        <IconChevronRight className="h-3.5 w-3.5" />
        <Link href="/teacher/courses" className="hover:text-gray-600">
          Mes cours
        </Link>
        <IconChevronRight className="h-3.5 w-3.5" />
        <span className="text-gray-600">Nouveau cours</span>
      </nav>

      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100 sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <IconGraduationCap className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-lg font-bold text-gray-900">Créer un cours</h1>
            <p className="text-sm text-gray-500">
              Vous pourrez ajouter des modules, chapitres et leçons juste après.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <label htmlFor="title" className="mb-1.5 block text-sm font-medium text-gray-700">
              Titre du cours
            </label>
            <input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex. Préparation IELTS — Module Écrit"
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-gray-800 shadow-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 ${
                titleError
                  ? "border-rose-300 focus:ring-rose-100"
                  : "border-gray-200 focus:border-blue-300 focus:ring-blue-100"
              }`}
            />
            {titleError && <p className="mt-1.5 text-xs text-rose-600">{titleError}</p>}
          </div>

          <div>
            <label
              htmlFor="description"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Description{" "}
              <span className="font-normal text-gray-400">(optionnel)</span>
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={5}
              placeholder="Décrivez les objectifs et le contenu du cours..."
              className="w-full resize-none rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {error}
            </p>
          )}

          <div className="mt-1 flex items-center gap-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-[#0F2E64] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#123a80] disabled:opacity-60"
            >
              {isSubmitting ? "Création…" : "Créer le cours"}
            </button>
            <Link
              href="/teacher/courses"
              className="rounded-xl px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              Annuler
            </Link>
          </div>

          <p className="text-xs text-gray-400">
            Le cours sera créé en brouillon. Vous pourrez le publier une fois son
            contenu (modules, chapitres, leçons) prêt.
          </p>
        </form>
      </div>
    </div>
  );
}
