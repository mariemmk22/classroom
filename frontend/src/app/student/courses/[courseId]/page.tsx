"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { CourseTree } from "@/components/ui/CourseTree";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  IconCheckCircle,
  IconChevronRight,
  IconDocument,
  IconFileText,
  IconGraduationCap,
  IconHelpCircle,
  IconLayers,
  IconPlay,
} from "@/components/ui/icons";
import { RowSkeleton } from "@/components/ui/Skeleton";
import { useCourseDetail } from "@/hooks/useCourseDetail";
import { useCourseProgress } from "@/hooks/useCourseProgress";
import { useLeconFileUrl } from "@/hooks/useLeconFileUrl";
import {
  countLecons,
  type Chapitre,
  type CourseModule,
  type Exercice,
  type Lecon,
} from "@/types/course";

/* ── selected content can be a lecon or an exercice ── */
type SelectedLecon    = { kind: "lecon";    lecon: Lecon;       chapitre: Chapitre; courseModule: CourseModule };
type SelectedExercice = { kind: "exercice"; exercice: Exercice; chapitre: Chapitre; courseModule: CourseModule };
type Selected = SelectedLecon | SelectedExercice;

export default function StudentCourseDetailPage() {
  const params   = useParams<{ courseId: string }>();
  const courseId = Number(params.courseId);
  const { course, isLoading, error } = useCourseDetail(courseId);

  const [selected, setSelected]     = useState<Selected | null>(null);
  const { completedIds, toggle: toggleCompleted } = useCourseProgress(courseId);

  /* Auto-select first lecon */
  useEffect(() => {
    if (!course || selected) return;
    for (const mod of course.modules) {
      for (const ch of mod.chapitres ?? []) {
        const first = ch.lecons?.[0];
        if (first) {
          setSelected({ kind: "lecon", lecon: first, chapitre: ch, courseModule: mod });
          return;
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course]);

  const totalLecons = useMemo(() => countLecons(course?.modules), [course]);
  const progressPct = totalLecons > 0 ? Math.round((completedIds.size / totalLecons) * 100) : 0;

  const selectedLeconId    = selected?.kind === "lecon"    ? selected.lecon.id    : null;
  const selectedExerciceId = selected?.kind === "exercice" ? selected.exercice.id : null;

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5">

      {/* ── Breadcrumb ── */}
      <nav className="flex items-center gap-1.5 text-sm text-gray-400">
        <Link href="/student" className="hover:text-gray-600 transition-colors">Tableau de bord</Link>
        <IconChevronRight className="h-3.5 w-3.5" />
        <Link href="/student/courses" className="hover:text-gray-600 transition-colors">Mes cours</Link>
        <IconChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-gray-700">{course?.title ?? "…"}</span>
      </nav>

      {isLoading && <div className="space-y-3"><RowSkeleton /><RowSkeleton /><RowSkeleton /></div>}
      {!isLoading && error && <EmptyState icon={<IconGraduationCap />} title="Cours introuvable" description={error} />}

      {!isLoading && course && (
        <div className="flex flex-col gap-5">

          {/* ── Hero banner ── */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0F2E64] via-[#1a4080] to-[#2563eb] p-6 text-white shadow-lg">
            <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/5" />
            <div className="pointer-events-none absolute -bottom-16 left-1/3 h-52 w-52 rounded-full bg-white/5" />
            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex-1">
                <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-blue-200/70">Cours en cours</p>
                <h1 className="text-2xl font-bold leading-tight">{course.title}</h1>
                <p className="mt-1 text-sm text-blue-200/80">Par {course.teacher.full_name || course.teacher.email}</p>
                {course.description && (
                  <p className="mt-2 max-w-xl text-sm text-blue-100/70 leading-relaxed line-clamp-2">{course.description}</p>
                )}
                <div className="mt-4 flex flex-wrap gap-3">
                  <StatChip icon={<IconLayers className="h-3.5 w-3.5" />} label={`${course.modules.length} module${course.modules.length > 1 ? "s" : ""}`} />
                  <StatChip icon={<IconGraduationCap className="h-3.5 w-3.5" />} label={`${totalLecons} leçon${totalLecons > 1 ? "s" : ""}`} />
                  <StatChip icon={<IconCheckCircle className="h-3.5 w-3.5" />} label={`${completedIds.size} terminée${completedIds.size > 1 ? "s" : ""}`} color="emerald" />
                </div>
              </div>
              <div className="shrink-0 w-full sm:w-52 rounded-2xl bg-white/10 backdrop-blur-sm p-4 ring-1 ring-white/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-white/80">Progression</span>
                  <span className="text-lg font-bold text-white">{progressPct}%</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/20">
                  <div className="h-full rounded-full bg-emerald-400 transition-all duration-500" style={{ width: `${progressPct}%` }} />
                </div>
                <p className="mt-2 text-xs text-white/60">{completedIds.size} / {totalLecons} leçons terminées</p>
                {progressPct === 100 && (
                  <div className="mt-3 flex items-center gap-1.5 rounded-xl bg-emerald-400/20 px-3 py-2 text-xs font-semibold text-emerald-200 ring-1 ring-emerald-400/30">
                    <IconCheckCircle className="h-4 w-4" /> Cours terminé !
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── Grid ── */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[340px_1fr]">

            {/* Sidebar */}
            <div className="flex flex-col gap-3 lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:self-start lg:overflow-y-auto">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400">Sommaire</h2>
                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                  {course.modules.length} module{course.modules.length > 1 ? "s" : ""}
                </span>
              </div>
              <CourseTree
                modules={course.modules}
                mode="student"
                selectedLeconId={selectedLeconId}
                selectedExerciceId={selectedExerciceId}
                completedLeconIds={completedIds}
                onSelectLecon={(lecon, chapitre, mod) =>
                  setSelected({ kind: "lecon", lecon, chapitre, courseModule: mod })
                }
                onSelectExercice={(exercice, chapitre, mod) =>
                  setSelected({ kind: "exercice", exercice, chapitre, courseModule: mod })
                }
              />
            </div>

            {/* Viewer */}
            <div className="min-h-[480px] overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
              {!selected && (
                <div className="flex h-full items-center justify-center p-8">
                  <EmptyState icon={<IconGraduationCap />} title="Sélectionnez une leçon" description="Choisissez une leçon ou un exercice dans le sommaire." />
                </div>
              )}
              {selected?.kind === "lecon" && (
                <LeconViewer
                  key={selected.lecon.id}
                  courseId={courseId}
                  lecon={selected.lecon}
                  chapitre={selected.chapitre}
                  courseModule={selected.courseModule}
                  isCompleted={completedIds.has(selected.lecon.id)}
                  onToggleCompleted={() => toggleCompleted(selected.lecon.id)}
                />
              )}
              {selected?.kind === "exercice" && (
                <ExerciceViewer
                  key={selected.exercice.id}
                  exercice={selected.exercice}
                  chapitre={selected.chapitre}
                  courseModule={selected.courseModule}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────── StatChip ── */
function StatChip({ icon, label, color = "white" }: { icon: React.ReactNode; label: string; color?: "white" | "emerald" }) {
  const cls = color === "emerald" ? "bg-emerald-400/20 text-emerald-100 ring-emerald-400/30" : "bg-white/10 text-white/80 ring-white/15";
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${cls}`}>{icon}{label}</span>;
}

/* ─────────────────────────────── LeconViewer ── */
const TYPE_META = {
  text:     { label: "Texte",    icon: IconFileText, bg: "bg-slate-100",  fg: "text-slate-700",  bar: "bg-slate-400" },
  video:    { label: "Vidéo",    icon: IconPlay,     bg: "bg-violet-100", fg: "text-violet-700", bar: "bg-violet-500" },
  document: { label: "Document", icon: IconDocument, bg: "bg-blue-100",   fg: "text-blue-700",   bar: "bg-blue-500"   },
};

function LeconViewer({ courseId, lecon, chapitre, courseModule, isCompleted, onToggleCompleted }: {
  courseId: number; lecon: Lecon; chapitre: Chapitre; courseModule: CourseModule; isCompleted: boolean; onToggleCompleted: () => void;
}) {
  const meta = TYPE_META[lecon.type];
  const Icon = meta.icon;
  const { blobUrl, isLoading: fileLoading, error: fileError } = useLeconFileUrl(courseId, courseModule.id, chapitre.id, lecon.id, lecon.file_path);

  return (
    <div className="flex h-full flex-col">
      <div className={`h-1 w-full ${meta.bar}`} />
      <div className="border-b border-gray-100 px-6 py-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.bg} ${meta.fg}`}><Icon className="h-4 w-4" /></span>
            <div>
              <p className="text-xs font-medium text-gray-400">{courseModule.title}<span className="mx-1.5 text-gray-300">›</span>{chapitre.title}</p>
              <h3 className="mt-0.5 text-lg font-bold text-gray-900">{lecon.title}</h3>
              <span className={`mt-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${meta.bg} ${meta.fg}`}><Icon className="h-3 w-3" />{meta.label}</span>
            </div>
          </div>
          <button type="button" onClick={onToggleCompleted}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition-all ${isCompleted ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-300 hover:bg-emerald-100" : "border border-gray-200 text-gray-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"}`}>
            <IconCheckCircle className={`h-4 w-4 ${isCompleted ? "text-emerald-500" : "text-gray-400"}`} />
            {isCompleted ? "Terminé ✓" : "Marquer comme terminé"}
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-auto px-6 py-5">
        {lecon.type === "text" && (
          <div className="prose prose-sm max-w-none whitespace-pre-wrap text-gray-700 leading-relaxed">
            {lecon.content || <span className="italic text-gray-400">Aucun contenu.</span>}
          </div>
        )}
        {lecon.type === "video" && (
          <>
            {fileLoading && <MediaSkeleton label="Chargement de la vidéo…" />}
            {!fileLoading && fileError && <Unavailable label={fileError} icon={<IconPlay className="h-8 w-8 text-gray-300" />} />}
            {!fileLoading && !fileError && blobUrl && <video key={blobUrl} controls className="aspect-video w-full rounded-xl bg-black shadow-md" src={blobUrl} />}
            {!fileLoading && !fileError && !blobUrl && <Unavailable label="Vidéo indisponible." icon={<IconPlay className="h-8 w-8 text-gray-300" />} />}
          </>
        )}
        {lecon.type === "document" && (
          <>
            {fileLoading && <MediaSkeleton label="Chargement du document…" />}
            {!fileLoading && fileError && <Unavailable label={fileError} icon={<IconDocument className="h-8 w-8 text-gray-300" />} />}
            {!fileLoading && !fileError && blobUrl && (
              <div className="overflow-hidden rounded-xl border border-gray-200 shadow-sm">
                <iframe src={blobUrl} className="h-[560px] w-full" title={lecon.title} />
                <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50 px-4 py-2.5">
                  <span className="text-xs text-gray-400">Document</span>
                  <a href={blobUrl} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-blue-700 hover:underline">Ouvrir dans un nouvel onglet</a>
                </div>
              </div>
            )}
            {!fileLoading && !fileError && !blobUrl && <Unavailable label="Document indisponible." icon={<IconDocument className="h-8 w-8 text-gray-300" />} />}
          </>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────────── ExerciceViewer ── */
function ExerciceViewer({ exercice, chapitre, courseModule }: {
  exercice: Exercice; chapitre: Chapitre; courseModule: CourseModule;
}) {
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [openAnswer, setOpenAnswer]         = useState("");
  const [submitted, setSubmitted]           = useState(false);

  const isQCM      = exercice.type === "qcm";
  const isVraiFaux = exercice.type === "vrai_faux";
  const isOuverte  = exercice.type === "ouverte";

  const isCorrect = submitted && exercice.correct_answer !== null
    ? (isOuverte ? true : selectedAnswer === exercice.correct_answer)
    : null;

  function handleSubmit() {
    if (isOuverte && !openAnswer.trim()) return;
    if (!isOuverte && !selectedAnswer) return;
    setSubmitted(true);
  }

  function handleRetry() {
    setSelectedAnswer(null);
    setOpenAnswer("");
    setSubmitted(false);
  }

  /* Labels */
  const typeLabel = isQCM ? "QCM" : isVraiFaux ? "Vrai / Faux" : "Question ouverte";

  return (
    <div className="flex h-full flex-col">
      {/* Amber stripe */}
      <div className="h-1 w-full bg-amber-400" />

      {/* Header */}
      <div className="border-b border-gray-100 px-6 py-4">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <IconHelpCircle className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-medium text-gray-400">
              {courseModule.title}<span className="mx-1.5 text-gray-300">›</span>{chapitre.title}
            </p>
            <h3 className="mt-0.5 text-lg font-bold text-gray-900">{exercice.title}</h3>
            <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">
              <IconHelpCircle className="h-3 w-3" />{typeLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-auto px-6 py-6">
        {/* Question */}
        <p className="mb-6 text-base font-semibold text-gray-900">{exercice.question}</p>

        {/* ── QCM ── */}
        {isQCM && exercice.options && (
          <div className="flex flex-col gap-2.5">
            {exercice.options.map((opt, idx) => {
              const optKey = String(idx);
              const isChosen  = selectedAnswer === optKey;
              const isCorrectOpt = exercice.correct_answer === optKey;

              let cls = "border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-50";
              if (submitted) {
                if (isCorrectOpt) cls = "border-emerald-400 bg-emerald-50";
                else if (isChosen && !isCorrectOpt) cls = "border-red-400 bg-red-50";
                else cls = "border-gray-200 bg-gray-50 opacity-60";
              } else if (isChosen) {
                cls = "border-blue-500 bg-blue-50";
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={submitted}
                  onClick={() => setSelectedAnswer(optKey)}
                  className={`flex items-center gap-3 rounded-xl border-2 px-4 py-3.5 text-left text-sm font-medium transition-all ${cls}`}
                >
                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition-colors ${
                    isChosen && !submitted ? "border-blue-500 bg-blue-500 text-white" :
                    submitted && isCorrectOpt ? "border-emerald-500 bg-emerald-500 text-white" :
                    submitted && isChosen ? "border-red-500 bg-red-500 text-white" :
                    "border-gray-300 text-gray-500"
                  }`}>
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="flex-1">{opt}</span>
                  {submitted && isCorrectOpt && <IconCheckCircle className="h-5 w-5 shrink-0 text-emerald-500" />}
                </button>
              );
            })}
          </div>
        )}

        {/* ── Vrai / Faux ── */}
        {isVraiFaux && (
          <div className="flex gap-4">
            {["true", "false"].map((val) => {
              const label      = val === "true" ? "✓ Vrai" : "✗ Faux";
              const isChosen   = selectedAnswer === val;
              const isCorrectOpt = exercice.correct_answer === val;

              let cls = "border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-50";
              if (submitted) {
                cls = isCorrectOpt ? "border-emerald-400 bg-emerald-50 text-emerald-800" :
                      isChosen     ? "border-red-400 bg-red-50 text-red-800" :
                                     "border-gray-200 bg-gray-50 opacity-60";
              } else if (isChosen) {
                cls = "border-blue-500 bg-blue-50";
              }

              return (
                <button
                  key={val}
                  type="button"
                  disabled={submitted}
                  onClick={() => setSelectedAnswer(val)}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-xl border-2 py-5 text-base font-bold transition-all ${cls}`}
                >
                  {label}
                  {submitted && isCorrectOpt && <IconCheckCircle className="h-5 w-5 text-emerald-500" />}
                </button>
              );
            })}
          </div>
        )}

        {/* ── Question ouverte ── */}
        {isOuverte && (
          <div className="flex flex-col gap-3">
            <textarea
              rows={5}
              disabled={submitted}
              value={openAnswer}
              onChange={(e) => setOpenAnswer(e.target.value)}
              placeholder="Rédigez votre réponse ici…"
              className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-700 placeholder-gray-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100 disabled:bg-gray-50"
            />
          </div>
        )}

        {/* ── Feedback after submit ── */}
        {submitted && (
          <div className={`mt-5 rounded-xl border p-4 ${
            isOuverte ? "border-blue-200 bg-blue-50" :
            isCorrect ? "border-emerald-200 bg-emerald-50" : "border-red-200 bg-red-50"
          }`}>
            {/* Result */}
            {!isOuverte && (
              <p className={`font-bold ${isCorrect ? "text-emerald-700" : "text-red-700"}`}>
                {isCorrect ? "✓ Bonne réponse !" : "✗ Mauvaise réponse"}
              </p>
            )}
            {isOuverte && (
              <div>
                <p className="font-bold text-blue-700">Votre réponse :</p>
                <p className="mt-1 text-sm text-gray-700 italic">"{openAnswer}"</p>
              </div>
            )}

            {/* Correct answer for QCM/VraiFaux */}
            {!isOuverte && !isCorrect && exercice.correct_answer !== null && exercice.options && (
              <p className="mt-1 text-sm text-gray-700">
                Bonne réponse : <span className="font-semibold">{exercice.options[Number(exercice.correct_answer)]}</span>
              </p>
            )}
            {isVraiFaux && !isCorrect && (
              <p className="mt-1 text-sm text-gray-700">
                Bonne réponse : <span className="font-semibold">{exercice.correct_answer === "true" ? "Vrai" : "Faux"}</span>
              </p>
            )}

            {/* Indicative answer for open question */}
            {isOuverte && exercice.correct_answer && (
              <div className="mt-3 border-t border-blue-200 pt-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">Réponse indicative</p>
                <p className="mt-1 text-sm text-gray-700">{exercice.correct_answer}</p>
              </div>
            )}

            {/* Explanation */}
            {exercice.explanation && (
              <div className={`mt-3 border-t pt-3 ${isOuverte ? "border-blue-200" : isCorrect ? "border-emerald-200" : "border-red-200"}`}>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Explication</p>
                <p className="mt-1 text-sm text-gray-700">{exercice.explanation}</p>
              </div>
            )}
          </div>
        )}

        {/* ── Actions ── */}
        <div className="mt-6 flex gap-3">
          {!submitted && (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isOuverte ? !openAnswer.trim() : !selectedAnswer}
              className="rounded-xl bg-[#0F2E64] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#123a80] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Valider ma réponse
            </button>
          )}
          {submitted && (
            <button
              type="button"
              onClick={handleRetry}
              className="rounded-xl border border-gray-200 px-6 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
            >
              ↩ Réessayer
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Helpers ── */
function MediaSkeleton({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl bg-gray-50 py-16 ring-1 ring-gray-100 animate-pulse">
      <div className="h-8 w-8 rounded-full bg-gray-200" />
      <span className="text-sm text-gray-400">{label}</span>
    </div>
  );
}

function Unavailable({ label, icon }: { label: string; icon: React.ReactNode }) {
  return (
    <div className="flex h-52 flex-col items-center justify-center gap-3 rounded-xl bg-gray-50 text-sm text-gray-400 ring-1 ring-gray-100">
      {icon}<span>{label}</span>
    </div>
  );
}
