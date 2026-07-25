"use client";

import { useState } from "react";

import { Modal } from "@/components/ui/Modal";
import { IconPlus, IconX } from "@/components/ui/icons";
import type { Exercice, ExerciceType } from "@/types/course";

export interface ExerciceFormValues {
  title: string;
  type: ExerciceType;
  question: string;
  options: string[] | null;
  correct_answer: string | null;
  explanation: string | null;
}

interface ExerciceFormModalProps {
  open: boolean;
  onClose: () => void;
  initialExercice?: Exercice | null;
  onSubmit: (values: ExerciceFormValues) => Promise<void>;
}

const inputClass =
  "w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100";

const TYPE_OPTIONS: { value: ExerciceType; label: string; hint: string }[] = [
  { value: "qcm", label: "QCM", hint: "Choix multiple, une bonne réponse" },
  { value: "vrai_faux", label: "Vrai / Faux", hint: "Affirmation à valider" },
  { value: "ouverte", label: "Question ouverte", hint: "Réponse libre de l'étudiant" },
];

function initialOptions(exercice?: Exercice | null): string[] {
  if (exercice?.type === "qcm" && exercice.options?.length) return exercice.options;
  return ["", ""];
}

export function ExerciceFormModal({
  open,
  onClose,
  initialExercice,
  onSubmit,
}: ExerciceFormModalProps) {
  const isEdit = !!initialExercice;
  const [title, setTitle] = useState(initialExercice?.title ?? "");
  const [type, setType] = useState<ExerciceType>(initialExercice?.type ?? "qcm");
  const [question, setQuestion] = useState(initialExercice?.question ?? "");
  const [options, setOptions] = useState<string[]>(initialOptions(initialExercice));
  const [correctIndex, setCorrectIndex] = useState<number | null>(
    initialExercice?.type === "qcm" && initialExercice.correct_answer !== null
      ? Number(initialExercice.correct_answer)
      : null
  );
  const [correctBool, setCorrectBool] = useState<boolean | null>(
    initialExercice?.type === "vrai_faux" ? initialExercice.correct_answer === "vrai" : null
  );
  const [correctText, setCorrectText] = useState(
    initialExercice?.type === "ouverte" ? initialExercice.correct_answer ?? "" : ""
  );
  const [explanation, setExplanation] = useState(initialExercice?.explanation ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const key = initialExercice?.id ?? "new";

  function updateOption(index: number, value: string) {
    setOptions((prev) => prev.map((o, i) => (i === index ? value : o)));
  }

  function addOption() {
    setOptions((prev) => [...prev, ""]);
  }

  function removeOption(index: number) {
    setOptions((prev) => prev.filter((_, i) => i !== index));
    setCorrectIndex((prev) => (prev === index ? null : prev !== null && prev > index ? prev - 1 : prev));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (title.trim().length < 2) {
      setError("Le titre doit contenir au moins 2 caractères.");
      return;
    }
    if (question.trim().length < 2) {
      setError("La question ne peut pas être vide.");
      return;
    }

    let payload: ExerciceFormValues;

    if (type === "qcm") {
      const cleanOptions = options.map((o) => o.trim()).filter(Boolean);
      if (cleanOptions.length < 2) {
        setError("Ajoute au moins 2 options.");
        return;
      }
      if (correctIndex === null || !options[correctIndex]?.trim()) {
        setError("Sélectionne la bonne réponse parmi les options.");
        return;
      }
      // Recalcule l'index correct après nettoyage des options vides.
      const correctOptionValue = options[correctIndex].trim();
      const newIndex = cleanOptions.indexOf(correctOptionValue);
      payload = {
        title: title.trim(),
        type,
        question: question.trim(),
        options: cleanOptions,
        correct_answer: String(newIndex),
        explanation: explanation.trim() || null,
      };
    } else if (type === "vrai_faux") {
      if (correctBool === null) {
        setError("Indique si l'affirmation est vraie ou fausse.");
        return;
      }
      payload = {
        title: title.trim(),
        type,
        question: question.trim(),
        options: null,
        correct_answer: correctBool ? "vrai" : "faux",
        explanation: explanation.trim() || null,
      };
    } else {
      payload = {
        title: title.trim(),
        type,
        question: question.trim(),
        options: null,
        correct_answer: correctText.trim() || null,
        explanation: explanation.trim() || null,
      };
    }

    setError(null);
    setIsSubmitting(true);
    try {
      await onSubmit(payload);
      onClose();
    } catch {
      setError("Une erreur est survenue. Réessayez.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      key={key}
      open={open}
      onClose={onClose}
      title={isEdit ? "Modifier l'exercice" : "Nouvel exercice"}
      description="Un exercice permet à l'étudiant de vérifier sa compréhension du chapitre."
      size="md"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">Titre</label>
          <input
            autoFocus
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex. Vérification : accords du participe passé"
            className={inputClass}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Type d'exercice
          </label>
          <div className="grid grid-cols-3 gap-2">
            {TYPE_OPTIONS.map((opt) => {
              const isSelected = type === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  disabled={isEdit}
                  onClick={() => setType(opt.value)}
                  className={`rounded-xl border px-2 py-2.5 text-center transition-colors ${
                    isSelected
                      ? "border-violet-300 bg-violet-50 text-violet-700"
                      : "border-gray-200 text-gray-500 hover:bg-gray-50"
                  } ${isEdit ? "cursor-not-allowed opacity-60" : ""}`}
                >
                  <span className="block text-xs font-semibold">{opt.label}</span>
                  <span className="mt-0.5 block text-[11px] leading-tight text-gray-400">
                    {opt.hint}
                  </span>
                </button>
              );
            })}
          </div>
          {isEdit && (
            <p className="mt-1.5 text-xs text-gray-400">
              Le type ne peut pas être changé après création.
            </p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">Question</label>
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            rows={2}
            placeholder="Ex. Quel est le participe passé du verbe « prendre » ?"
            className={inputClass}
          />
        </div>

        {type === "qcm" && (
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Options (sélectionne la bonne réponse)
            </label>
            <div className="flex flex-col gap-2">
              {options.map((opt, i) => (
                <div key={i} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCorrectIndex(i)}
                    aria-label="Marquer comme bonne réponse"
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                      correctIndex === i
                        ? "border-emerald-500 bg-emerald-500"
                        : "border-gray-300 hover:border-emerald-400"
                    }`}
                  >
                    {correctIndex === i && (
                      <span className="h-2 w-2 rounded-full bg-white" />
                    )}
                  </button>
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => updateOption(i, e.target.value)}
                    placeholder={`Option ${i + 1}`}
                    className={inputClass}
                  />
                  {options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeOption(i)}
                      className="shrink-0 rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-red-600"
                      aria-label="Retirer cette option"
                    >
                      <IconX className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={addOption}
                className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-lg border border-dashed border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-600 hover:border-blue-300 hover:text-blue-700"
              >
                <IconPlus className="h-3.5 w-3.5" />
                Ajouter une option
              </button>
            </div>
          </div>
        )}

        {type === "vrai_faux" && (
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Cette affirmation est…
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setCorrectBool(true)}
                className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                  correctBool === true
                    ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                    : "border-gray-200 text-gray-500 hover:bg-gray-50"
                }`}
              >
                Vraie
              </button>
              <button
                type="button"
                onClick={() => setCorrectBool(false)}
                className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                  correctBool === false
                    ? "border-red-300 bg-red-50 text-red-700"
                    : "border-gray-200 text-gray-500 hover:bg-gray-50"
                }`}
              >
                Fausse
              </button>
            </div>
          </div>
        )}

        {type === "ouverte" && (
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Réponse indicative <span className="font-normal text-gray-400">(optionnel)</span>
            </label>
            <textarea
              value={correctText}
              onChange={(e) => setCorrectText(e.target.value)}
              rows={2}
              placeholder="Ce que tu attends comme réponse, pour t'y référer en corrigeant."
              className={inputClass}
            />
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Explication <span className="font-normal text-gray-400">(optionnel)</span>
          </label>
          <textarea
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            rows={2}
            placeholder="Affichée à l'étudiant après sa réponse."
            className={inputClass}
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-xl bg-[#0F2E64] px-4 py-2 text-sm font-medium text-white hover:bg-[#123a80] disabled:opacity-50"
          >
            {isSubmitting ? "Enregistrement…" : isEdit ? "Enregistrer" : "Créer l'exercice"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
