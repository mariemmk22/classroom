"use client";

import { useState } from "react";

import { Modal } from "@/components/ui/Modal";
import type { Chapitre } from "@/types/course";

interface ChapitreFormModalProps {
  open: boolean;
  onClose: () => void;
  initialChapitre?: Chapitre | null;
  onSubmit: (values: { title: string }) => Promise<void>;
}

const inputClass =
  "w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100";

export function ChapitreFormModal({
  open,
  onClose,
  initialChapitre,
  onSubmit,
}: ChapitreFormModalProps) {
  const isEdit = !!initialChapitre;
  const [title, setTitle] = useState(initialChapitre?.title ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const key = initialChapitre?.id ?? "new";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (title.trim().length < 2) {
      setError("Le titre doit contenir au moins 2 caractères.");
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      await onSubmit({ title: title.trim() });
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
      title={isEdit ? "Modifier le chapitre" : "Nouveau chapitre"}
      description={
        isEdit
          ? "Change le titre de ce chapitre."
          : "Un chapitre regroupe les leçons et exercices d'une même partie."
      }
      size="sm"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Titre du chapitre
          </label>
          <input
            autoFocus
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex. Le présent de l'indicatif"
            className={inputClass}
          />
          {error && <p className="mt-1.5 text-sm text-red-600">{error}</p>}
        </div>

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
            {isSubmitting ? "Enregistrement…" : isEdit ? "Enregistrer" : "Créer le chapitre"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
