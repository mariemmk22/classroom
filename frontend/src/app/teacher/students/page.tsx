"use client";

import { useMemo, useState } from "react";

import { EmptyState } from "@/components/ui/EmptyState";
import { IconBook, IconSearch, IconUsers } from "@/components/ui/icons";
import { RowSkeleton } from "@/components/ui/Skeleton";
import { useTeacherEnrollments } from "@/hooks/useTeacherEnrollments";

export default function TeacherStudentsPage() {
  const { enrollments, isLoading, error } = useTeacherEnrollments();
  const [activeCourseId, setActiveCourseId] = useState<number | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");

  /* Build course list from enrollments */
  const courses = useMemo(() => {
    const map = new Map<number, { id: number; title: string; count: number }>();
    enrollments.forEach((e) => {
      const existing = map.get(e.course_id);
      if (existing) {
        existing.count++;
      } else {
        map.set(e.course_id, { id: e.course.id, title: e.course.title, count: 1 });
      }
    });
    return Array.from(map.values());
  }, [enrollments]);

  /* Filtered enrollments */
  const filtered = useMemo(() => {
    let result = enrollments;
    if (activeCourseId !== "all") {
      result = result.filter((e) => e.course_id === activeCourseId);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (e) =>
          e.student.full_name?.toLowerCase().includes(q) ||
          e.student.email.toLowerCase().includes(q)
      );
    }
    return result;
  }, [enrollments, activeCourseId, searchQuery]);

  /* Unique students in current view */
  const uniqueStudents = useMemo(() => {
    const seen = new Set<number>();
    return filtered.filter((e) => {
      if (seen.has(e.student_id)) return false;
      seen.add(e.student_id);
      return true;
    });
  }, [filtered]);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">

      {/* ── Header ── */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-gray-900">Étudiants inscrits</h1>
        <p className="text-sm text-gray-500">Vue par cours — cliquez sur un cours pour filtrer</p>
      </div>

      {/* ── Loading ── */}
      {isLoading && (
        <div className="space-y-3"><RowSkeleton /><RowSkeleton /><RowSkeleton /></div>
      )}

      {/* ── Error ── */}
      {!isLoading && error && (
        <EmptyState icon={<IconUsers />} title="Erreur" description={error} />
      )}

      {/* ── Empty ── */}
      {!isLoading && !error && enrollments.length === 0 && (
        <EmptyState
          icon={<IconUsers />}
          title="Aucune inscription"
          description="Les étudiants qui s'inscrivent à vos cours apparaîtront ici."
        />
      )}

      {/* ── Content ── */}
      {!isLoading && !error && enrollments.length > 0 && (
        <div className="flex flex-col gap-5">

          {/* ── Stats row ── */}
          <div className="grid grid-cols-3 gap-4">
            <StatCard value={courses.length} label="Cours" color="blue" />
            <StatCard value={enrollments.length} label="Inscriptions" color="violet" />
            <StatCard
              value={new Set(enrollments.map((e) => e.student_id)).size}
              label="Étudiants"
              color="emerald"
            />
          </div>

          {/* ── Course tabs ── */}
          <div className="flex flex-wrap gap-2">
            <CourseTab
              label="Tous les cours"
              count={enrollments.length}
              active={activeCourseId === "all"}
              onClick={() => { setActiveCourseId("all"); setSearchQuery(""); }}
            />
            {courses.map((c) => (
              <CourseTab
                key={c.id}
                label={c.title}
                count={c.count}
                active={activeCourseId === c.id}
                onClick={() => { setActiveCourseId(c.id); setSearchQuery(""); }}
              />
            ))}
          </div>

          {/* ── Active course header ── */}
          {activeCourseId !== "all" && (
            <div className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-[#0F2E64] to-[#2563eb] px-5 py-4 text-white">
              <IconBook className="h-5 w-5 shrink-0 opacity-80" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest opacity-70">Cours sélectionné</p>
                <p className="text-base font-bold">
                  {courses.find((c) => c.id === activeCourseId)?.title}
                </p>
              </div>
              <span className="ml-auto rounded-full bg-white/20 px-3 py-1 text-sm font-semibold">
                {filtered.length} étudiant{filtered.length > 1 ? "s" : ""}
              </span>
            </div>
          )}

          {/* ── Search ── */}
          <div className="relative">
            <IconSearch className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher par nom ou email…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm shadow-sm transition-colors focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* ── No results ── */}
          {uniqueStudents.length === 0 && (
            <EmptyState
              icon={<IconUsers />}
              title="Aucun résultat"
              description="Essayez de modifier votre recherche."
            />
          )}

          {/* ── Student table ── */}
          {uniqueStudents.length > 0 && (
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              {/* Table header */}
              <div className="grid grid-cols-[auto_1fr_1fr_auto] gap-4 border-b border-gray-100 bg-gray-50 px-5 py-3 text-xs font-semibold uppercase tracking-widest text-gray-400">
                <span>#</span>
                <span>Étudiant</span>
                <span>{activeCourseId === "all" ? "Cours inscrits" : "Inscrit le"}</span>
                <span className="text-right">Inscriptions</span>
              </div>

              {/* Rows */}
              <div className="divide-y divide-gray-100">
                {uniqueStudents.map((enrollment, idx) => {
                  const { student } = enrollment;
                  /* All enrollments for this student in current view */
                  const studentEnrollments = filtered.filter(
                    (e) => e.student_id === student.id
                  );

                  return (
                    <div
                      key={student.id}
                      className="grid grid-cols-[auto_1fr_1fr_auto] items-center gap-4 px-5 py-4 transition-colors hover:bg-gray-50/80"
                    >
                      {/* Index */}
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gray-100 text-xs font-bold text-gray-500">
                        {idx + 1}
                      </span>

                      {/* Student info */}
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-400 to-blue-600 text-sm font-bold text-white">
                          {student.full_name?.[0]?.toUpperCase() ||
                            student.email[0].toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-gray-900">
                            {student.full_name || "Sans nom"}
                          </p>
                          <p className="truncate text-xs text-gray-500">{student.email}</p>
                        </div>
                      </div>

                      {/* Courses or date */}
                      <div className="min-w-0">
                        {activeCourseId === "all" ? (
                          <div className="flex flex-wrap gap-1">
                            {studentEnrollments.map((e) => (
                              <span
                                key={e.id}
                                className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700"
                              >
                                <IconBook className="h-3 w-3" />
                                {e.course.title}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-sm text-gray-500">
                            {new Date(enrollment.enrolled_at).toLocaleDateString("fr-FR", {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })}
                          </span>
                        )}
                      </div>

                      {/* Count badge */}
                      <span className="text-right text-sm font-bold text-gray-700">
                        {studentEnrollments.length}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ── CourseTab ── */
function CourseTab({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all ${
        active
          ? "bg-[#0F2E64] text-white shadow-sm"
          : "border border-gray-200 bg-white text-gray-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
      }`}
    >
      {label}
      <span
        className={`rounded-full px-2 py-0.5 text-xs font-bold ${
          active ? "bg-white/20 text-white" : "bg-gray-100 text-gray-600"
        }`}
      >
        {count}
      </span>
    </button>
  );
}

/* ── StatCard ── */
const statColors = {
  blue:    "from-blue-50 to-blue-100 text-blue-700 ring-blue-200",
  violet:  "from-violet-50 to-violet-100 text-violet-700 ring-violet-200",
  emerald: "from-emerald-50 to-emerald-100 text-emerald-700 ring-emerald-200",
};

function StatCard({
  value,
  label,
  color,
}: {
  value: number;
  label: string;
  color: keyof typeof statColors;
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br p-5 ring-1 ${statColors[color]}`}
    >
      <span className="text-3xl font-extrabold">{value}</span>
      <span className="mt-0.5 text-xs font-semibold uppercase tracking-widest opacity-70">
        {label}
      </span>
    </div>
  );
}
