"use client";

import { useMemo, useState } from "react";

import { EmptyState } from "@/components/ui/EmptyState";
import { IconGraduationCap, IconLayers, IconSearch } from "@/components/ui/icons";
import { CardSkeletonGrid } from "@/components/ui/Skeleton";
import { useMyEnrollments } from "@/hooks/useMyEnrollments";
import { usePublishedCourses } from "@/hooks/usePublishedCourses";
import * as enrollmentService from "@/services/enrollment-service";

export default function StudentCatalogPage() {
  const { courses, isLoading, error } = usePublishedCourses();
  const { enrollments, refresh: refreshEnrollments } = useMyEnrollments();
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  const enrolledIds = useMemo(
    () => new Set(enrollments.map((e) => e.course.id)),
    [enrollments]
  );

  const filtered = courses.filter((c) =>
    c.title.toLowerCase().includes(query.toLowerCase())
  );

  async function handleEnroll(courseId: number) {
    setBusyId(courseId);
    try {
      await enrollmentService.enrollToCourse(courseId);
      await refreshEnrollments();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Catalogue des cours</h1>
        <p className="mt-1 text-sm text-gray-500">
          Tous les cours publiés par les enseignants de la plateforme.
        </p>
      </div>

      <div className="relative max-w-md">
        <IconSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher un cours..."
          className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-100"
        />
      </div>

      {isLoading && <CardSkeletonGrid count={6} />}

      {!isLoading && error && (
        <EmptyState icon={<IconGraduationCap />} title="Erreur de chargement" description={error} />
      )}

      {!isLoading && !error && filtered.length === 0 && (
        <EmptyState
          icon={<IconGraduationCap />}
          title="Aucun cours disponible"
          description="Revenez plus tard, de nouveaux cours seront bientôt publiés."
        />
      )}

      {!isLoading && !error && filtered.length > 0 && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((course) => {
            const isEnrolled = enrolledIds.has(course.id);
            return (
              <div
                key={course.id}
                className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100"
              >
                <div className="flex h-28 items-center justify-center bg-gradient-to-br from-blue-600 to-indigo-800">
                  <IconLayers className="h-8 w-8 text-white/80" />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="line-clamp-2 text-sm font-semibold text-gray-900">
                    {course.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 flex-1 text-xs text-gray-500">
                    {course.description || "Aucune description pour ce cours."}
                  </p>
                  {isEnrolled ? (
                    <a
                      href={`/student/courses/${course.id}`}
                      className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-center text-sm font-semibold text-emerald-700"
                    >
                      Déjà inscrit — Ouvrir
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled={busyId === course.id}
                      onClick={() => handleEnroll(course.id)}
                      className="mt-4 rounded-xl bg-[#0F2E64] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#123a80] disabled:opacity-60"
                    >
                      {busyId === course.id ? "Inscription…" : "S'inscrire"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
