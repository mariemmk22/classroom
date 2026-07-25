"use client";

import { useState } from "react";

import {
  IconCheckCircle,
  IconChevronDown,
  IconChevronRight,
  IconDocument,
  IconFileText,
  IconHelpCircle,
  IconLayers,
  IconPlay,
} from "@/components/ui/icons";
import type { Chapitre, CourseModule, Exercice, Lecon, LeconType } from "@/types/course";

const LECON_META: Record<LeconType, { label: string; icon: (p: { className?: string }) => JSX.Element; bg: string; fg: string }> = {
  text:     { label: "Texte",    icon: IconFileText, bg: "bg-slate-100",  fg: "text-slate-500" },
  video:    { label: "Vidéo",    icon: IconPlay,     bg: "bg-violet-100", fg: "text-violet-600" },
  document: { label: "Document", icon: IconDocument, bg: "bg-blue-100",   fg: "text-blue-600"   },
};

const EXERCICE_TYPE_LABEL: Record<Exercice["type"], string> = {
  qcm:       "QCM",
  vrai_faux: "Vrai/Faux",
  ouverte:   "Ouverte",
};

interface CourseTreeProps {
  modules: CourseModule[];
  mode: "teacher" | "student";
  selectedLeconId?: number | null;
  selectedExerciceId?: number | null;
  completedLeconIds?: Set<number>;
  onSelectLecon?: (lecon: Lecon, chapitre: Chapitre, courseModule: CourseModule) => void;
  onSelectExercice?: (exercice: Exercice, chapitre: Chapitre, courseModule: CourseModule) => void;
  defaultOpenFirst?: boolean;
}

export function CourseTree({
  modules,
  mode,
  selectedLeconId = null,
  selectedExerciceId = null,
  completedLeconIds,
  onSelectLecon,
  onSelectExercice,
  defaultOpenFirst = true,
}: CourseTreeProps) {
  const [openModules, setOpenModules] = useState<Set<number>>(
    () => new Set(defaultOpenFirst && modules[0] ? [modules[0].id] : [])
  );
  const [openChapitres, setOpenChapitres] = useState<Set<number>>(() => {
    const first = modules[0]?.chapitres?.[0];
    return new Set(defaultOpenFirst && first ? [first.id] : []);
  });

  const toggle = (set: Set<number>, id: number): Set<number> => {
    const next = new Set(set);
    next.has(id) ? next.delete(id) : next.add(id);
    return next;
  };

  if (modules.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 px-4 py-10 text-center text-sm text-gray-400">
        Ce cours ne contient encore aucun module.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2.5">
      {modules.map((mod, modIdx) => {
        const isOpen     = openModules.has(mod.id);
        const chapitres  = mod.chapitres ?? [];
        const leconCount = chapitres.reduce((n, c) => n + (c.lecons?.length ?? 0), 0);
        const completedCount = completedLeconIds
          ? chapitres.reduce((n, c) => n + (c.lecons?.filter((l) => completedLeconIds.has(l.id)).length ?? 0), 0)
          : 0;
        const modProgress = leconCount > 0 ? Math.round((completedCount / leconCount) * 100) : 0;

        return (
          <div key={mod.id} className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

            {/* ── Module header ── */}
            <button
              type="button"
              onClick={() => setOpenModules((p) => toggle(p, mod.id))}
              className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-gray-50/80"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0F2E64]/10 text-sm font-bold text-[#0F2E64]">
                {modIdx + 1}
              </span>
              <span className="flex-1 min-w-0">
                <span className="block truncate text-sm font-semibold text-gray-900">{mod.title}</span>
                <span className="mt-0.5 flex items-center gap-2 text-xs text-gray-400">
                  <span className="inline-flex items-center gap-1">
                    <IconLayers className="h-3 w-3" />
                    {chapitres.length} chapitre{chapitres.length > 1 ? "s" : ""}
                  </span>
                  <span>·</span>
                  <span>{leconCount} leçon{leconCount > 1 ? "s" : ""}</span>
                  {mode === "student" && leconCount > 0 && (
                    <><span>·</span><span className="font-medium text-emerald-600">{modProgress}%</span></>
                  )}
                </span>
                {mode === "student" && leconCount > 0 && (
                  <div className="mt-1.5 h-1 w-full max-w-[120px] overflow-hidden rounded-full bg-gray-200">
                    <div className="h-full rounded-full bg-emerald-400 transition-all duration-300" style={{ width: `${modProgress}%` }} />
                  </div>
                )}
              </span>
              <IconChevronDown className={`h-4 w-4 shrink-0 text-gray-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
            </button>

            {/* ── Module body ── */}
            {isOpen && (
              <div className="space-y-2 border-t border-gray-100 bg-gray-50/40 px-3 py-3">
                {chapitres.length === 0 && (
                  <p className="px-2 py-1 text-xs text-gray-400">Aucun chapitre dans ce module.</p>
                )}

                {chapitres.map((ch, chIdx) => {
                  const isChOpen  = openChapitres.has(ch.id);
                  const lecons    = ch.lecons    ?? [];
                  const exercices = ch.exercices ?? [];
                  const totalItems = lecons.length + exercices.length;

                  return (
                    <div key={ch.id} className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                      {/* ── Chapitre header ── */}
                      <button
                        type="button"
                        onClick={() => setOpenChapitres((p) => toggle(p, ch.id))}
                        className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left transition-colors hover:bg-gray-50"
                      >
                        <IconChevronRight className={`h-3.5 w-3.5 shrink-0 text-gray-400 transition-transform duration-200 ${isChOpen ? "rotate-90" : ""}`} />
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-violet-50 text-[10px] font-bold text-violet-600">
                          {chIdx + 1}
                        </span>
                        <span className="flex-1 min-w-0 truncate text-sm font-medium text-gray-800">{ch.title}</span>
                        <span className="shrink-0 text-xs text-gray-400">
                          {lecons.length} leçon{lecons.length > 1 ? "s" : ""}
                          {exercices.length > 0 && ` · ${exercices.length} exo`}
                        </span>
                      </button>

                      {/* ── Chapitre items ── */}
                      {isChOpen && (
                        <ul className="divide-y divide-gray-100 border-t border-gray-100">
                          {totalItems === 0 && (
                            <li className="px-10 py-2.5 text-xs text-gray-400">Aucun contenu dans ce chapitre.</li>
                          )}

                          {/* Leçons */}
                          {lecons.map((lecon, leconIdx) => {
                            const meta       = LECON_META[lecon.type];
                            const Icon       = meta.icon;
                            const isSelected = selectedLeconId === lecon.id;
                            const isDone     = completedLeconIds?.has(lecon.id);
                            const clickable  = mode === "student" && !!onSelectLecon;

                            return (
                              <li key={`lecon-${lecon.id}`}>
                                <button
                                  type="button"
                                  disabled={!clickable}
                                  onClick={() => onSelectLecon?.(lecon, ch, mod)}
                                  className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                                    isSelected ? "bg-blue-50" : clickable ? "hover:bg-gray-50" : ""
                                  }`}
                                >
                                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold transition-colors ${
                                    isDone ? "bg-emerald-100 text-emerald-600" : isSelected ? `${meta.bg} ${meta.fg}` : "bg-gray-100 text-gray-500"
                                  }`}>
                                    {isDone ? <IconCheckCircle className="h-3.5 w-3.5" /> : leconIdx + 1}
                                  </span>
                                  <span className={`flex-1 min-w-0 truncate text-sm transition-colors ${
                                    isSelected ? "font-semibold text-blue-800" : isDone ? "text-gray-400 line-through" : "text-gray-700"
                                  }`}>
                                    {lecon.title}
                                  </span>
                                  <span className={`shrink-0 flex h-5 w-5 items-center justify-center rounded-full ${meta.bg} ${meta.fg}`} title={meta.label}>
                                    <Icon className="h-3 w-3" />
                                  </span>
                                </button>
                              </li>
                            );
                          })}

                          {/* Exercices (mode étudiant uniquement) */}
                          {mode === "student" && exercices.map((exercice) => {
                            const isSelected = selectedExerciceId === exercice.id;
                            const clickable  = !!onSelectExercice;

                            return (
                              <li key={`exercice-${exercice.id}`}>
                                <button
                                  type="button"
                                  disabled={!clickable}
                                  onClick={() => onSelectExercice?.(exercice, ch, mod)}
                                  className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                                    isSelected ? "bg-amber-50" : clickable ? "hover:bg-gray-50" : ""
                                  }`}
                                >
                                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                                    isSelected ? "bg-amber-100 text-amber-700" : "bg-amber-50 text-amber-500"
                                  }`}>
                                    <IconHelpCircle className="h-3.5 w-3.5" />
                                  </span>
                                  <span className={`flex-1 min-w-0 truncate text-sm transition-colors ${
                                    isSelected ? "font-semibold text-amber-800" : "text-gray-700"
                                  }`}>
                                    {exercice.title}
                                  </span>
                                  <span className="shrink-0 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-600">
                                    {EXERCICE_TYPE_LABEL[exercice.type]}
                                  </span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
