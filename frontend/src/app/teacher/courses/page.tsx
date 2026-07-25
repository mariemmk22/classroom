"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/Badge";
import { CourseCard } from "@/components/ui/CourseCard";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  IconGraduationCap,
  IconLayers,
  IconPlus,
  IconSearch,
} from "@/components/ui/icons";
import { CardSkeletonGrid } from "@/components/ui/Skeleton";
import { useCourseCounts } from "@/hooks/useCourseCounts";
import { useMyCourses } from "@/hooks/useMyCourses";

export default function TeacherCoursesPage() {
  const { courses, isLoading, error } = useMyCourses();
  const { counts } = useCourseCounts(courses);
  const [query, setQuery] = useState("");

  const filtered = useMemo(
    () => courses.filter((c) => c.title.toLowerCase().includes(query.toLowerCase())),
    [courses, query]
  );

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Mes cours</h1>
          <p className="mt-1 text-sm text-gray-500">
            {courses.length} cours au total — cliquez sur un cours pour gérer ses
            modules, chapitres et leçons.
          </p>
        </div>
        <Link
          href="/teacher/courses/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F2E64] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#123a80]"
        >
          <IconPlus className="h-4 w-4" />
          Créer un cours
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
          title={courses.length === 0 ? "Aucun cours pour le moment" : "Aucun résultat"}
          description={
            courses.length === 0
              ? "Créez votre premier cours pour commencer à ajouter du contenu."
              : "Essayez un autre terme de recherche."
          }
          action={
            courses.length === 0 ? (
              <Link
                href="/teacher/courses/new"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F2E64] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#123a80]"
              >
                <IconPlus className="h-4 w-4" />
                Créer un cours
              </Link>
            ) : undefined
          }
        />
      )}

      {!isLoading && !error && filtered.length > 0 && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((course) => {
            const c = counts[course.id];
            return (
              <CourseCard
                key={course.id}
                course={course}
                href={`/teacher/courses/${course.id}`}
                statusBadge={
                  <Badge tone={course.is_published ? "green" : "amber"}>
                    {course.is_published ? "Publié" : "Brouillon"}
                  </Badge>
                }
                footer={
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <span className="inline-flex items-center gap-1">
                      <IconLayers className="h-3.5 w-3.5" />
                      {c ? c.modules : "…"} modules
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <IconGraduationCap className="h-3.5 w-3.5" />
                      {c ? c.lecons : "…"} leçons
                    </span>
                  </div>
                }
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
