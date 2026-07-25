"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/Badge";
import { CourseCard } from "@/components/ui/CourseCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconCheckCircle, IconGraduationCap, IconSearch } from "@/components/ui/icons";
import { CardSkeletonGrid } from "@/components/ui/Skeleton";
import { useMyEnrollments } from "@/hooks/useMyEnrollments";

export default function StudentCoursesPage() {
  const { enrollments, isLoading, error } = useMyEnrollments();
  const [query, setQuery] = useState("");

  const filtered = useMemo(
    () =>
      enrollments.filter((e) =>
        e.course.title.toLowerCase().includes(query.toLowerCase())
      ),
    [enrollments, query]
  );

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Mes cours inscrits</h1>
          <p className="mt-1 text-sm text-gray-500">
            {enrollments.length} cours — cliquez sur un cours pour reprendre là où vous
            en étiez.
          </p>
        </div>
        <Link
          href="/student/catalog"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          Parcourir le catalogue
        </Link>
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
          title={enrollments.length === 0 ? "Aucune inscription" : "Aucun résultat"}
          description={
            enrollments.length === 0
              ? "Inscrivez-vous à un cours depuis le catalogue pour le retrouver ici."
              : "Essayez un autre terme de recherche."
          }
          action={
            enrollments.length === 0 ? (
              <Link
                href="/student/catalog"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F2E64] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#123a80]"
              >
                Parcourir le catalogue
              </Link>
            ) : undefined
          }
        />
      )}

      {!isLoading && !error && filtered.length > 0 && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((enrollment) => (
            <CourseCard
              key={enrollment.id}
              course={enrollment.course}
              href={`/student/courses/${enrollment.course.id}`}
              statusBadge={<Badge tone="blue">Inscrit</Badge>}
              footer={
                <span className="inline-flex items-center gap-1.5 text-xs text-gray-500">
                  <IconCheckCircle className="h-3.5 w-3.5 text-emerald-500" />
                  Inscrit le{" "}
                  {new Date(enrollment.enrolled_at).toLocaleDateString("fr-FR", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
