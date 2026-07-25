"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";

import {
  IconBook,
  IconDashboard,
  IconGraduationCap,
  IconLogOut,
  IconPlus,
  IconSearch,
  IconSettings,
  IconUsers,
  IconX,
} from "@/components/ui/icons";

export interface SidebarCourseLink {
  id: number;
  title: string;
  isPublished?: boolean;
}

interface SidebarProps {
  role: "teacher" | "student";
  courses: SidebarCourseLink[];
  isLoadingCourses: boolean;
  userName?: string | null;
  userEmail?: string;
  onSignOut: () => void;
  isOpenOnMobile: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  role,
  courses,
  isLoadingCourses,
  userName,
  userEmail,
  onSignOut,
  isOpenOnMobile,
  onCloseMobile,
}: SidebarProps) {
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const base = role === "teacher" ? "/teacher" : "/student";

  const navItems = useMemo(
    () => [
      { href: base, label: "Tableau de bord", icon: IconDashboard, exact: true },
      { href: `${base}/courses`, label: role === "teacher" ? "Mes cours" : "Mes inscriptions", icon: IconBook },
      ...(role === "teacher"
        ? [{ href: `${base}/students`, label: "Étudiants", icon: IconUsers }]
        : []),
      { href: `${base}/settings`, label: "Paramètres", icon: IconSettings },
    ],
    [base, role]
  );

  const filteredCourses = courses.filter((c) =>
    c.title.toLowerCase().includes(query.toLowerCase())
  );

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const initial = (userName || userEmail || "?").trim().charAt(0).toUpperCase();

  return (
    <>
      {isOpenOnMobile && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-screen w-72 shrink-0 flex-col bg-[#0F2E64] text-white transition-transform lg:sticky lg:top-0 lg:translate-x-0 ${
          isOpenOnMobile ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex items-center gap-3 px-5 py-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400 text-sm font-bold text-[#0F2E64]">
            <IconGraduationCap className="h-5 w-5" />
          </span>
          <div className="flex-1">
            <p className="text-sm font-bold leading-tight text-white">Classroom</p>
            <p className="text-xs leading-tight text-blue-200">
              {role === "teacher" ? "Espace Enseignant" : "Espace Étudiant"}
            </p>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-blue-200 hover:bg-white/10 lg:hidden"
          >
            <IconX className="h-5 w-5" />
          </button>
        </div>

        <div className="h-px bg-white/10" />

        {/* Main nav */}
        <nav className="flex flex-col gap-1 px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-white/10 text-white"
                    : "text-blue-100/80 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {item.label}
              </Link>
            );
          })}

          {role === "teacher" && (
            <Link
              href="/teacher/courses/new"
              className="mt-1 flex items-center gap-3 rounded-xl border border-dashed border-white/20 px-3 py-2.5 text-sm font-medium text-amber-300 transition-colors hover:border-amber-300/60 hover:bg-white/5"
            >
              <IconPlus className="h-5 w-5 shrink-0" />
              Créer un cours
            </Link>
          )}
        </nav>

        <div className="h-px bg-white/10" />

        {/* Course list */}
        <div className="flex min-h-0 flex-1 flex-col px-3 py-4">
          <div className="flex items-center justify-between px-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-300">
              {role === "teacher" ? "Mes cours" : "Mes cours inscrits"}
            </p>
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-medium text-blue-100">
              {courses.length}
            </span>
          </div>

          {courses.length > 4 && (
            <div className="relative mt-2 px-1">
              <IconSearch className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-blue-300" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Rechercher..."
                className="w-full rounded-lg bg-white/10 py-1.5 pl-8 pr-2 text-xs text-white placeholder:text-blue-300 focus:bg-white/15 focus:outline-none"
              />
            </div>
          )}

          <div className="mt-2 flex-1 space-y-0.5 overflow-y-auto pr-1">
            {isLoadingCourses &&
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="mx-2 my-1 h-8 animate-pulse rounded-lg bg-white/5" />
              ))}

            {!isLoadingCourses && filteredCourses.length === 0 && (
              <p className="px-3 py-4 text-xs text-blue-300">
                {courses.length === 0
                  ? role === "teacher"
                    ? "Vous n'avez pas encore créé de cours."
                    : "Aucune inscription pour le moment."
                  : "Aucun cours ne correspond."}
              </p>
            )}

            {filteredCourses.map((course) => {
              const href = `${base}/courses/${course.id}`;
              const active = isActive(href);
              return (
                <Link
                  key={course.id}
                  href={href}
                  className={`group flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors ${
                    active
                      ? "bg-amber-400 text-[#0F2E64] font-semibold"
                      : "text-blue-100 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                      active ? "bg-[#0F2E64]" : "bg-blue-400/60 group-hover:bg-blue-200"
                    }`}
                  />
                  <span className="line-clamp-1 flex-1">{course.title}</span>
                  {role === "teacher" && course.isPublished === false && (
                    <span
                      className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-medium ${
                        active ? "bg-[#0F2E64]/10 text-[#0F2E64]" : "bg-white/10 text-blue-200"
                      }`}
                    >
                      Brouillon
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>

        {/* User footer */}
        <div className="border-t border-white/10 p-3">
          <div className="flex items-center gap-3 rounded-xl px-2 py-2">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-400 text-sm font-bold text-[#0F2E64]">
              {initial}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">
                {userName || "Utilisateur"}
              </p>
              <p className="truncate text-xs text-blue-300">
                {userEmail || (role === "teacher" ? "Enseignant" : "Étudiant")}
              </p>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              title="Se déconnecter"
              className="shrink-0 rounded-lg p-2 text-blue-200 transition-colors hover:bg-white/10 hover:text-white"
            >
              <IconLogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
