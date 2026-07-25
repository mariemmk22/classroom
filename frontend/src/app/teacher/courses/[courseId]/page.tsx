"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useRef, useState } from "react";

import { Badge } from "@/components/ui/Badge";
import {
  CurriculumEditor,
  type CurriculumEditorHandle,
} from "@/components/curriculum/CurriculumEditor";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  IconChevronRight,
  IconGraduationCap,
  IconHelpCircle,
  IconLayers,
  IconPlus,
} from "@/components/ui/icons";
import { RowSkeleton } from "@/components/ui/Skeleton";
import { useCourseDetail } from "@/hooks/useCourseDetail";
import * as courseService from "@/services/course-service";
import { countChapitres, countExercices, countLecons } from "@/types/course";

export default function TeacherCourseDetailPage() {
  const params = useParams<{ courseId: string }>();
  const courseId = Number(params.courseId);
  const { course, isLoading, error, refresh } = useCourseDetail(courseId);
  const editorRef = useRef<CurriculumEditorHandle>(null);
  const [isPublishing, setIsPublishing] = useState(false);

  async function handleTogglePublish() {
    if (!course) return;
    setIsPublishing(true);
    try {
      await courseService.updateCourse(courseId, { is_published: !course.is_published });
      await refresh();
    } catch {
      // you could show a toast here
    } finally {
      setIsPublishing(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">

      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-gray-400">
        <Link href="/teacher" className="hover:text-gray-600 transition-colors">
          Tableau de bord
        </Link>
        <IconChevronRight className="h-3.5 w-3.5" />
        <Link href="/teacher/courses" className="hover:text-gray-600 transition-colors">
          Mes cours
        </Link>
        <IconChevronRight className="h-3.5 w-3.5" />
        <span className="text-gray-700 font-medium">{course?.title ?? "…"}</span>
      </nav>

      {/* Loading */}
      {isLoading && (
        <div className="space-y-3">
          <RowSkeleton />
          <RowSkeleton />
          <RowSkeleton />
        </div>
      )}

      {/* Error */}
      {!isLoading && error && (
        <EmptyState icon={<IconGraduationCap />} title="Cours introuvable" description={error} />
      )}

      {/* Content */}
      {!isLoading && course && (
        <div className="flex flex-col gap-6">

          {/* ── Hero Header ── */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0F2E64] via-[#1a4080] to-[#2563eb] p-6 text-white shadow-lg">
            {/* Background decoration */}
            <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/5" />
            <div className="pointer-events-none absolute -bottom-12 -left-12 h-48 w-48 rounded-full bg-white/5" />

            <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2.5 mb-2">
                  <h1 className="text-2xl font-bold">{course.title}</h1>
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      course.is_published
                        ? "bg-emerald-400/20 text-emerald-100 ring-1 ring-emerald-400/30"
                        : "bg-amber-400/20 text-amber-100 ring-1 ring-amber-400/30"
                    }`}
                  >
                    {course.is_published ? "● Publié" : "● Brouillon"}
                  </span>
                </div>
                <p className="max-w-2xl text-sm text-blue-100/80 leading-relaxed">
                  {course.description || "Aucune description pour ce cours."}
                </p>
              </div>

              <div className="flex shrink-0 gap-2 self-start">
                <button
                  type="button"
                  className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur-sm hover:bg-white/20 transition-colors"
                >
                  Modifier
                </button>
                <button
                  type="button"
                  onClick={handleTogglePublish}
                  disabled={isPublishing}
                  className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${
                    course.is_published
                      ? "bg-red-500/80 hover:bg-red-500 text-white"
                      : "bg-emerald-400 hover:bg-emerald-300 text-emerald-900"
                  }`}
                >
                  {isPublishing
                    ? "…"
                    : course.is_published
                    ? "Dépublier"
                    : "Publier"}
                </button>
              </div>
            </div>

            {/* Stats bar */}
            <div className="relative mt-5 grid grid-cols-2 gap-3 border-t border-white/10 pt-5 sm:grid-cols-4">
              <StatPill
                icon={<IconLayers className="h-4 w-4" />}
                value={course.modules.length}
                label="module"
                color="blue"
              />
              <StatPill
                icon={<IconLayers className="h-4 w-4" />}
                value={countChapitres(course.modules)}
                label="chapitre"
                color="violet"
              />
              <StatPill
                icon={<IconGraduationCap className="h-4 w-4" />}
                value={countLecons(course.modules)}
                label="leçon"
                color="emerald"
              />
              <StatPill
                icon={<IconHelpCircle className="h-4 w-4" />}
                value={countExercices(course.modules)}
                label="exercice"
                color="amber"
              />
            </div>
          </div>

          {/* ── Curriculum Section ── */}
          <div>
            {/* Section header */}
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Contenu du cours</h2>
                <p className="text-sm text-gray-500">
                  Organisez vos modules, chapitres et leçons
                </p>
              </div>
              <button
                type="button"
                onClick={() => editorRef.current?.openCreateModule()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F2E64] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#123a80] transition-colors"
              >
                <IconPlus className="h-4 w-4" />
                Ajouter un module
              </button>
            </div>

            <CurriculumEditor
              ref={editorRef}
              courseId={courseId}
              modules={course.modules}
              onRefresh={refresh}
            />
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Local helper components ── */

type StatColor = "blue" | "violet" | "emerald" | "amber";

const colorMap: Record<StatColor, string> = {
  blue:    "bg-blue-400/15 text-blue-100",
  violet:  "bg-violet-400/15 text-violet-100",
  emerald: "bg-emerald-400/15 text-emerald-100",
  amber:   "bg-amber-400/15 text-amber-100",
};

function StatPill({
  icon,
  value,
  label,
  color,
}: {
  icon: React.ReactNode;
  value: number;
  label: string;
  color: StatColor;
}) {
  return (
    <div className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 ${colorMap[color]}`}>
      <span className="shrink-0 opacity-80">{icon}</span>
      <div>
        <span className="text-base font-bold leading-none">{value}</span>
        <span className="ml-1.5 text-xs opacity-75">
          {label}{value > 1 ? "s" : ""}
        </span>
      </div>
    </div>
  );
}
