"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/Badge";
import { CourseCard } from "@/components/ui/CourseCard";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  IconBook,
  IconCheckCircle,
  IconClock,
  IconGraduationCap,
  IconLayers,
  IconPlus,
} from "@/components/ui/icons";
import { CardSkeletonGrid } from "@/components/ui/Skeleton";
import { StatCard } from "@/components/ui/StatCard";
import { useAuth } from "@/hooks/useAuth";
import { useCourseCounts } from "@/hooks/useCourseCounts";
import { useMyCourses } from "@/hooks/useMyCourses";

type FilterKey = "all" | "published" | "draft";

export default function TeacherDashboardPage() {
  const { user } = useAuth();
  const { courses, isLoading, error } = useMyCourses();
  const { counts } = useCourseCounts(courses);
  const [filter, setFilter] = useState<FilterKey>("all");

  const publishedCount = courses.filter((c) => c.is_published).length;
  const draftCount = courses.length - publishedCount;
  const totalModules = Object.values(counts).reduce((n, c) => n + c.modules, 0);
  const totalLecons = Object.values(counts).reduce((n, c) => n + c.lecons, 0);

  const filteredCourses = useMemo(() => {
    if (filter === "published") return courses.filter((c) => c.is_published);
    if (filter === "draft") return courses.filter((c) => !c.is_published);
    return courses;
  }, [courses, filter]);

  const today = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0F2E64] to-[#1B4B9C] px-6 py-7 text-white sm:px-8">
        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <h1 className="text-xl font-bold sm:text-2xl">
              Bonjour, {user?.full_name || "Professeur"} 👋
            </h1>
            <p className="mt-1 text-sm capitalize text-blue-200">{today}</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/teacher/courses/new"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-[#0F2E64] shadow-sm transition-colors hover:bg-amber-300"
            >
              <IconPlus className="h-4 w-4" />
              Créer un cours
            </Link>
          </div>
        </div>
        <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/5" />
        <div className="pointer-events-none absolute -bottom-16 right-24 h-40 w-40 rounded-full bg-white/5" />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          icon={<IconBook />}
          tone="blue"
          label="Cours créés"
          value={courses.length}
          hint={isLoading ? "…" : `${draftCount} brouillon${draftCount > 1 ? "s" : ""}`}
        />
        <StatCard
          icon={<IconCheckCircle />}
          tone="green"
          label="Cours publiés"
          value={publishedCount}
          hint="Visibles des étudiants"
        />
        <StatCard
          icon={<IconLayers />}
          tone="amber"
          label="Modules au total"
          value={totalModules}
          hint="Tous cours confondus"
        />
        <StatCard
          icon={<IconGraduationCap />}
          tone="purple"
          label="Leçons au total"
          value={totalLecons}
          hint="Tous cours confondus"
        />
      </div>

      {/* Courses */}
      <div>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Vos cours</h2>
          <div className="inline-flex rounded-xl bg-gray-100 p-1 text-sm">
            {(
              [
                { key: "all", label: "Tous" },
                { key: "published", label: "Publiés" },
                { key: "draft", label: "Brouillons" },
              ] as { key: FilterKey; label: string }[]
            ).map((tab) => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key)}
                className={`rounded-lg px-3.5 py-1.5 font-medium transition-colors ${
                  filter === tab.key
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {isLoading && <CardSkeletonGrid count={6} />}

        {!isLoading && error && (
          <EmptyState
            icon={<IconBook />}
            title="Erreur de chargement"
            description={error}
          />
        )}

        {!isLoading && !error && courses.length === 0 && (
          <EmptyState
            icon={<IconGraduationCap />}
            title="Aucun cours pour le moment"
            description="Créez votre premier cours pour commencer à ajouter des modules, chapitres et leçons."
            action={
              <Link
                href="/teacher/courses/new"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F2E64] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#123a80]"
              >
                <IconPlus className="h-4 w-4" />
                Créer un cours
              </Link>
            }
          />
        )}

        {!isLoading && !error && courses.length > 0 && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredCourses.map((course) => {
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
    </div>
  );
}
