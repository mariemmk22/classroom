"use client";

import { forwardRef, useImperativeHandle, useState } from "react";

import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ChapitreFormModal } from "@/components/curriculum/ChapitreFormModal";
import { ExerciceFormModal, type ExerciceFormValues } from "@/components/curriculum/ExerciceFormModal";
import { LeconFormModal, type LeconFormValues } from "@/components/curriculum/LeconFormModal";
import { ModuleFormModal } from "@/components/curriculum/ModuleFormModal";
import { Badge } from "@/components/ui/Badge";
import {
  IconChevronDown,
  IconChevronRight,
  IconDocument,
  IconFileText,
  IconHelpCircle,
  IconLayers,
  IconPencil,
  IconPlay,
  IconPlus,
  IconTrash,
} from "@/components/ui/icons";
import * as curriculum from "@/services/curriculum-service";
import type { Chapitre, CourseModule, Exercice, Lecon, LeconType } from "@/types/course";

/* ─────────────────────────────────────────────────── constants ── */

const LECON_TYPE_META: Record<LeconType, { label: string; icon: typeof IconFileText; bg: string; fg: string }> = {
  text:     { label: "Texte",    icon: IconFileText, bg: "bg-slate-100",  fg: "text-slate-600" },
  video:    { label: "Vidéo",    icon: IconPlay,     bg: "bg-violet-100", fg: "text-violet-600" },
  document: { label: "Document", icon: IconDocument, bg: "bg-blue-100",   fg: "text-blue-600" },
};

const EXERCICE_TYPE_LABEL: Record<Exercice["type"], string> = {
  qcm:      "QCM",
  vrai_faux:"Vrai / Faux",
  ouverte:  "Ouverte",
};

/* ─────────────────────────────────────────────────── types ── */

type ModalState =
  | { kind: "none" }
  | { kind: "module"; module: CourseModule | null }
  | { kind: "chapitre"; moduleId: number; chapitre: Chapitre | null }
  | { kind: "lecon"; moduleId: number; chapitreId: number; lecon: Lecon | null }
  | { kind: "exercice"; moduleId: number; chapitreId: number; exercice: Exercice | null };

type DeleteTarget =
  | { kind: "module"; id: number; label: string }
  | { kind: "chapitre"; id: number; moduleId: number; label: string }
  | { kind: "lecon"; id: number; moduleId: number; chapitreId: number; label: string }
  | { kind: "exercice"; id: number; moduleId: number; chapitreId: number; label: string };

interface CurriculumEditorProps {
  courseId: number;
  modules: CourseModule[];
  onRefresh: () => Promise<void>;
}

export interface CurriculumEditorHandle {
  openCreateModule: () => void;
}

/* ─────────────────────────────────────────────────── small helpers ── */

function IconBtn({
  icon: Icon,
  onClick,
  danger = false,
  label,
}: {
  icon: typeof IconPencil;
  onClick: (e: React.MouseEvent) => void;
  danger?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); onClick(e); }}
      aria-label={label}
      className={`rounded-lg p-1.5 transition-colors ${
        danger
          ? "text-gray-400 hover:bg-red-50 hover:text-red-500"
          : "text-gray-400 hover:bg-gray-100 hover:text-gray-700"
      }`}
    >
      <Icon className="h-3.5 w-3.5" />
    </button>
  );
}

function AddBtn({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-gray-300 px-2.5 py-1.5 text-xs font-medium text-gray-500 transition-colors hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700"
    >
      <IconPlus className="h-3 w-3" />
      {label}
    </button>
  );
}

/* ─────────────────────────────────────────────────── main component ── */

export const CurriculumEditor = forwardRef<CurriculumEditorHandle, CurriculumEditorProps>(
  function CurriculumEditor({ courseId, modules, onRefresh }, ref) {
    const [openModules, setOpenModules]   = useState<Set<number>>(() => new Set());
    const [openChapitres, setOpenChapitres] = useState<Set<number>>(() => new Set());
    const [modal, setModal]               = useState<ModalState>({ kind: "none" });
    const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);

    useImperativeHandle(ref, () => ({
      openCreateModule: () => setModal({ kind: "module", module: null }),
    }));

    const toggle = (set: Set<number>, id: number): Set<number> => {
      const next = new Set(set);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    };

    const closeModal = () => setModal({ kind: "none" });

    /* ── submit handlers ── */

    async function handleModuleSubmit(values: { title: string }) {
      if (modal.kind !== "module") return;
      modal.module
        ? await curriculum.updateModule(courseId, modal.module.id, values)
        : await curriculum.createModule(courseId, { title: values.title, order: modules.length });
      await onRefresh();
    }

    async function handleChapitreSubmit(values: { title: string }) {
      if (modal.kind !== "chapitre") return;
      const mod = modules.find((m) => m.id === modal.moduleId);
      if (modal.chapitre) {
        await curriculum.updateChapitre(courseId, modal.moduleId, modal.chapitre.id, values);
      } else {
        await curriculum.createChapitre(courseId, modal.moduleId, {
          title: values.title,
          order: mod?.chapitres?.length ?? 0,
        });
        setOpenModules((prev) => new Set(prev).add(modal.moduleId));
      }
      await onRefresh();
    }

    async function handleLeconSubmit(values: LeconFormValues) {
      if (modal.kind !== "lecon") return;
      const { moduleId, chapitreId, lecon } = modal;
      if (lecon) {
        await curriculum.updateLecon(courseId, moduleId, chapitreId, lecon.id, {
          title: values.title,
          content: values.content,
        });
        if (values.file)
          await curriculum.uploadLeconFile(courseId, moduleId, chapitreId, lecon.id, values.file);
      } else {
        const ch = findChapitre(modules, moduleId, chapitreId);
        const created = await curriculum.createLecon(courseId, moduleId, chapitreId, {
          title: values.title,
          type: values.type,
          content: values.content,
          order: ch?.lecons?.length ?? 0,
        });
        if (values.file)
          await curriculum.uploadLeconFile(courseId, moduleId, chapitreId, created.id, values.file);
      }
      await onRefresh();
    }

    async function handleExerciceSubmit(values: ExerciceFormValues) {
      if (modal.kind !== "exercice") return;
      const { moduleId, chapitreId, exercice } = modal;
      if (exercice) {
        await curriculum.updateExercice(courseId, moduleId, chapitreId, exercice.id, values);
      } else {
        const ch = findChapitre(modules, moduleId, chapitreId);
        await curriculum.createExercice(courseId, moduleId, chapitreId, {
          ...values,
          order: ch?.exercices?.length ?? 0,
        });
      }
      await onRefresh();
    }

    async function handleDelete() {
      if (!deleteTarget) return;
      switch (deleteTarget.kind) {
        case "module":
          await curriculum.deleteModule(courseId, deleteTarget.id); break;
        case "chapitre":
          await curriculum.deleteChapitre(courseId, deleteTarget.moduleId, deleteTarget.id); break;
        case "lecon":
          await curriculum.deleteLecon(courseId, deleteTarget.moduleId, deleteTarget.chapitreId, deleteTarget.id); break;
        case "exercice":
          await curriculum.deleteExercice(courseId, deleteTarget.moduleId, deleteTarget.chapitreId, deleteTarget.id); break;
      }
      await onRefresh();
    }

    /* ── render ── */

    return (
      <div className="flex flex-col gap-3">

        {/* Empty state */}
        {modules.length === 0 && (
          <div className="flex flex-col items-center gap-4 rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 px-6 py-14 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-50">
              <IconLayers className="h-7 w-7 text-blue-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700">Aucun module pour l'instant</p>
              <p className="mt-0.5 text-xs text-gray-400">
                Commencez par créer votre premier module pour structurer le contenu.
              </p>
            </div>
            <AddBtn
              label="Créer le premier module"
              onClick={() => setModal({ kind: "module", module: null })}
            />
          </div>
        )}

        {/* Module list */}
        {modules.map((mod, modIdx) => {
          const isOpen      = openModules.has(mod.id);
          const chapitres   = mod.chapitres ?? [];
          const leconCount  = chapitres.reduce((n, c) => n + (c.lecons?.length   ?? 0), 0);
          const exoCount    = chapitres.reduce((n, c) => n + (c.exercices?.length ?? 0), 0);

          return (
            <div
              key={mod.id}
              className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md"
            >
              {/* Module header */}
              <button
                type="button"
                onClick={() => setOpenModules((p) => toggle(p, mod.id))}
                className="flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-gray-50/80"
              >
                {/* Index badge */}
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0F2E64]/10 text-sm font-bold text-[#0F2E64]">
                  {modIdx + 1}
                </span>

                {/* Title + meta */}
                <span className="flex-1 min-w-0">
                  <span className="block truncate text-sm font-semibold text-gray-900">
                    {mod.title}
                  </span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-gray-400">
                    <span className="inline-flex items-center gap-1">
                      <IconLayers className="h-3 w-3" />
                      {chapitres.length} chapitre{chapitres.length > 1 ? "s" : ""}
                    </span>
                    <span>·</span>
                    <span>{leconCount} leçon{leconCount > 1 ? "s" : ""}</span>
                    <span>·</span>
                    <span>{exoCount} exercice{exoCount > 1 ? "s" : ""}</span>
                  </span>
                </span>

                {/* Actions */}
                <span className="flex items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
                  <IconBtn
                    icon={IconPencil}
                    label="Modifier le module"
                    onClick={() => setModal({ kind: "module", module: mod })}
                  />
                  <IconBtn
                    icon={IconTrash}
                    danger
                    label="Supprimer le module"
                    onClick={() =>
                      setDeleteTarget({ kind: "module", id: mod.id, label: mod.title })
                    }
                  />
                </span>

                <IconChevronDown
                  className={`h-4 w-4 shrink-0 text-gray-400 transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Module body */}
              {isOpen && (
                <div className="border-t border-gray-100 bg-gray-50/50 px-5 py-4 space-y-3">

                  {chapitres.length === 0 && (
                    <p className="text-xs text-gray-400 px-1">Aucun chapitre dans ce module.</p>
                  )}

                  {chapitres.map((ch, chIdx) => {
                    const isChOpen  = openChapitres.has(ch.id);
                    const lecons    = ch.lecons    ?? [];
                    const exercices = ch.exercices ?? [];

                    return (
                      <div
                        key={ch.id}
                        className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
                      >
                        {/* Chapitre header */}
                        <button
                          type="button"
                          onClick={() => setOpenChapitres((p) => toggle(p, ch.id))}
                          className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-gray-50"
                        >
                          <IconChevronRight
                            className={`h-3.5 w-3.5 shrink-0 text-gray-400 transition-transform duration-200 ${
                              isChOpen ? "rotate-90" : ""
                            }`}
                          />
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-violet-50 text-xs font-semibold text-violet-600">
                            {chIdx + 1}
                          </span>
                          <span className="flex-1 min-w-0 truncate text-sm font-medium text-gray-800">
                            {ch.title}
                          </span>
                          <span className="shrink-0 text-xs text-gray-400">
                            {lecons.length} leçon{lecons.length > 1 ? "s" : ""} · {exercices.length} exercice{exercices.length > 1 ? "s" : ""}
                          </span>
                          <span className="flex items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
                            <IconBtn
                              icon={IconPencil}
                              label="Modifier le chapitre"
                              onClick={() => setModal({ kind: "chapitre", moduleId: mod.id, chapitre: ch })}
                            />
                            <IconBtn
                              icon={IconTrash}
                              danger
                              label="Supprimer le chapitre"
                              onClick={() =>
                                setDeleteTarget({ kind: "chapitre", id: ch.id, moduleId: mod.id, label: ch.title })
                              }
                            />
                          </span>
                        </button>

                        {/* Chapitre body */}
                        {isChOpen && (
                          <div className="border-t border-gray-100 px-4 py-4 space-y-5">

                            {/* ── Leçons ── */}
                            <div>
                              <div className="mb-2 flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-widest text-gray-400">
                                  Leçons
                                </span>
                                <AddBtn
                                  label="Ajouter une leçon"
                                  onClick={() =>
                                    setModal({ kind: "lecon", moduleId: mod.id, chapitreId: ch.id, lecon: null })
                                  }
                                />
                              </div>

                              {lecons.length === 0 ? (
                                <p className="text-xs text-gray-400">Aucune leçon pour l'instant.</p>
                              ) : (
                                <ul className="flex flex-col divide-y divide-gray-100 rounded-xl border border-gray-100 overflow-hidden">
                                  {lecons.map((lecon) => {
                                    const meta = LECON_TYPE_META[lecon.type];
                                    const Icon = meta.icon;
                                    return (
                                      <li
                                        key={lecon.id}
                                        className="flex items-center gap-3 bg-white px-3 py-2.5 hover:bg-gray-50 transition-colors"
                                      >
                                        <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${meta.bg} ${meta.fg}`}>
                                          <Icon className="h-3.5 w-3.5" />
                                        </span>
                                        <span className="flex-1 min-w-0 truncate text-sm text-gray-800">
                                          {lecon.title}
                                        </span>
                                        <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${meta.bg} ${meta.fg}`}>
                                          {meta.label}
                                        </span>
                                        <span className="flex items-center gap-0.5">
                                          <IconBtn
                                            icon={IconPencil}
                                            label="Modifier la leçon"
                                            onClick={() =>
                                              setModal({ kind: "lecon", moduleId: mod.id, chapitreId: ch.id, lecon })
                                            }
                                          />
                                          <IconBtn
                                            icon={IconTrash}
                                            danger
                                            label="Supprimer la leçon"
                                            onClick={() =>
                                              setDeleteTarget({ kind: "lecon", id: lecon.id, moduleId: mod.id, chapitreId: ch.id, label: lecon.title })
                                            }
                                          />
                                        </span>
                                      </li>
                                    );
                                  })}
                                </ul>
                              )}
                            </div>

                            {/* ── Exercices ── */}
                            <div>
                              <div className="mb-2 flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-widest text-gray-400">
                                  Exercices
                                </span>
                                <AddBtn
                                  label="Ajouter un exercice"
                                  onClick={() =>
                                    setModal({ kind: "exercice", moduleId: mod.id, chapitreId: ch.id, exercice: null })
                                  }
                                />
                              </div>

                              {exercices.length === 0 ? (
                                <p className="text-xs text-gray-400">Aucun exercice pour l'instant.</p>
                              ) : (
                                <ul className="flex flex-col divide-y divide-gray-100 rounded-xl border border-gray-100 overflow-hidden">
                                  {exercices.map((exercice) => (
                                    <li
                                      key={exercice.id}
                                      className="flex items-center gap-3 bg-white px-3 py-2.5 hover:bg-gray-50 transition-colors"
                                    >
                                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
                                        <IconHelpCircle className="h-3.5 w-3.5" />
                                      </span>
                                      <span className="flex-1 min-w-0 truncate text-sm text-gray-800">
                                        {exercice.title}
                                      </span>
                                      <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
                                        {EXERCICE_TYPE_LABEL[exercice.type]}
                                      </span>
                                      <span className="flex items-center gap-0.5">
                                        <IconBtn
                                          icon={IconPencil}
                                          label="Modifier l'exercice"
                                          onClick={() =>
                                            setModal({ kind: "exercice", moduleId: mod.id, chapitreId: ch.id, exercice })
                                          }
                                        />
                                        <IconBtn
                                          icon={IconTrash}
                                          danger
                                          label="Supprimer l'exercice"
                                          onClick={() =>
                                            setDeleteTarget({ kind: "exercice", id: exercice.id, moduleId: mod.id, chapitreId: ch.id, label: exercice.title })
                                          }
                                        />
                                      </span>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Add chapitre CTA */}
                  <div className="pt-1">
                    <AddBtn
                      label="Ajouter un chapitre"
                      onClick={() => setModal({ kind: "chapitre", moduleId: mod.id, chapitre: null })}
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {/* ── Modals ── */}

        <ModuleFormModal
          open={modal.kind === "module"}
          onClose={closeModal}
          initialModule={modal.kind === "module" ? modal.module : null}
          onSubmit={handleModuleSubmit}
        />

        <ChapitreFormModal
          open={modal.kind === "chapitre"}
          onClose={closeModal}
          initialChapitre={modal.kind === "chapitre" ? modal.chapitre : null}
          onSubmit={handleChapitreSubmit}
        />

        <LeconFormModal
          open={modal.kind === "lecon"}
          onClose={closeModal}
          initialLecon={modal.kind === "lecon" ? modal.lecon : null}
          onSubmit={handleLeconSubmit}
        />

        <ExerciceFormModal
          open={modal.kind === "exercice"}
          onClose={closeModal}
          initialExercice={modal.kind === "exercice" ? modal.exercice : null}
          onSubmit={handleExerciceSubmit}
        />

        <ConfirmDialog
          open={!!deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
          title={
            deleteTarget?.kind === "module"    ? "Supprimer ce module ?"    :
            deleteTarget?.kind === "chapitre"  ? "Supprimer ce chapitre ?"  :
            deleteTarget?.kind === "lecon"     ? "Supprimer cette leçon ?"  :
                                                 "Supprimer cet exercice ?"
          }
          description={`« ${deleteTarget?.label} » sera supprimé définitivement avec tout son contenu.`}
        />
      </div>
    );
  }
);

/* ── utils ── */
function findChapitre(modules: CourseModule[], moduleId: number, chapitreId: number): Chapitre | undefined {
  return modules.find((m) => m.id === moduleId)?.chapitres?.find((c) => c.id === chapitreId);
}
