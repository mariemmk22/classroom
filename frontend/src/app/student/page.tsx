"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/Badge";
import { CourseCard } from "@/components/ui/CourseCard";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  IconCheckCircle,
  IconClock,
  IconGraduationCap,
  IconLayers,
  IconSparkle,
} from "@/components/ui/icons";
import { CardSkeletonGrid } from "@/components/ui/Skeleton";
import { StatCard } from "@/components/ui/StatCard";
import { useAuth } from "@/hooks/useAuth";
import { useMyEnrollments } from "@/hooks/useMyEnrollments";
import { usePublishedCourses } from "@/hooks/usePublishedCourses";
import * as enrollmentService from "@/services/enrollment-service";

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const { enrollments, isLoading, error, refresh } = useMyEnrollments();
  const { courses: catalog, isLoading: isCatalogLoading } = usePublishedCourses();
  const [enrollingId, setEnrollingId] = useState<number | null>(null);

  const enrolledIds = useMemo(
    () => new Set(enrollments.map((e) => e.course.id)),
    [enrollments]
  );
  const discoverCourses = catalog.filter((c) => !enrolledIds.has(c.id)).slice(0, 3);

  const today = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  async function handleEnroll(courseId: number) {
    setEnrollingId(courseId);
    try {
      await enrollmentService.enrollToCourse(courseId);
      await refresh();
    } finally {
      setEnrollingId(null);
    }
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0F2E64] to-[#1B4B9C] px-6 py-7 text-white sm:px-8">
        <div className="relative z-10">
          <h1 className="text-xl font-bold sm:text-2xl">
            Bonjour, {user?.full_name || "Étudiant"} 👋
          </h1>
          <p className="mt-1 text-sm capitalize text-blue-200">{today}</p>
        </div>
        <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/5" />
        <div className="pointer-events-none absolute -bottom-16 right-24 h-40 w-40 rounded-full bg-white/5" />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatCard
          icon={<IconGraduationCap />}
          tone="blue"
          label="Cours inscrits"
          value={enrollments.length}
          hint="Accessibles à tout moment"
        />
        <StatCard
          icon={<IconClock />}
          tone="amber"
          label="Dernière activité"
          value={
            enrollments.length > 0
              ? new Date(
                  Math.max(...enrollments.map((e) => new Date(e.enrolled_at).getTime()))
                ).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" })
              : "—"
          }
          hint="Dernière inscription"
        />
        <StatCard
          icon={<IconSparkle />}
          tone="purple"
          label="Cours disponibles"
          value={isCatalogLoading ? "…" : catalog.length}
          hint="Dans le catalogue"
        />
      </div>

      {/* Enrolled courses */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Mes cours</h2>
        </div>

        {isLoading && <CardSkeletonGrid count={3} />}

        {!isLoading && error && (
          <EmptyState icon={<IconGraduationCap />} title="Erreur de chargement" description={error} />
        )}

        {!isLoading && !error && enrollments.length === 0 && (
          <EmptyState
            icon={<IconGraduationCap />}
            title="Vous n'êtes inscrit à aucun cours"
            description="Parcourez le catalogue ci-dessous et inscrivez-vous à votre premier cours."
          />
        )}

        {!isLoading && !error && enrollments.length > 0 && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {enrollments.map((enrollment) => (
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

      {/* Discover */}
      {discoverCourses.length > 0 && (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Découvrir d&apos;autres cours
            </h2>
            <Link
              href="/student/catalog"
              className="text-sm font-medium text-blue-700 hover:underline"
            >
              Voir tout le catalogue
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {discoverCourses.map((course) => (
              <div
                key={course.id}
                className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100"
              >
                <div className="flex h-24 items-center justify-center bg-gradient-to-br from-slate-600 to-slate-800">
                  <IconLayers className="h-7 w-7 text-white/80" />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="line-clamp-1 text-sm font-semibold text-gray-900">
                    {course.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 flex-1 text-xs text-gray-500">
                    {course.description || "Aucune description pour ce cours."}
                  </p>
                  <button
                    type="button"
                    disabled={enrollingId === course.id}
                    onClick={() => handleEnroll(course.id)}
                    className="mt-4 rounded-xl bg-[#0F2E64] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#123a80] disabled:opacity-60"
                  >
                    {enrollingId === course.id ? "Inscription…" : "S'inscrire"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
