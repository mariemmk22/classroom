"use client";

import { useRef, useState } from "react";

import { Modal } from "@/components/ui/Modal";
import {
  IconDocument,
  IconFileText,
  IconPlay,
} from "@/components/ui/icons";
import type { Lecon, LeconType } from "@/types/course";

export interface LeconFormValues {
  title: string;
  type: LeconType;
  content: string | null;
  file: File | null;
}

interface LeconFormModalProps {
  open: boolean;
  onClose: () => void;
  initialLecon?: Lecon | null;
  onSubmit: (values: LeconFormValues) => Promise<void>;
}

const inputClass =
  "w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100";

const TYPE_OPTIONS: { value: LeconType; label: string; icon: typeof IconFileText; hint: string }[] = [
  { value: "text", label: "Texte", icon: IconFileText, hint: "Contenu rédigé directement" },
  { value: "video", label: "Vidéo", icon: IconPlay, hint: "Fichier vidéo à téléverser" },
  { value: "document", label: "Document", icon: IconDocument, hint: "PDF ou support à téléverser" },
];

export function LeconFormModal({ open, onClose, initialLecon, onSubmit }: LeconFormModalProps) {
  const isEdit = !!initialLecon;
  const [title, setTitle] = useState(initialLecon?.title ?? "");
  const [type, setType] = useState<LeconType>(initialLecon?.type ?? "text");
  const [content, setContent] = useState(initialLecon?.content ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const key = initialLecon?.id ?? "new";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (title.trim().length < 2) {
      setError("Le titre doit contenir au moins 2 caractères.");
      return;
    }
    if (type === "text" && content.trim().length === 0) {
      setError("Ajoute le contenu de la leçon, ou choisis un autre type.");
      return;
    }
    if (!isEdit && type !== "text" && !file) {
      setError("Sélectionne un fichier à téléverser pour ce type de leçon.");
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        type,
        content: type === "text" ? content.trim() : null,
        file,
      });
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
      title={isEdit ? "Modifier la leçon" : "Nouvelle leçon"}
      description="Une leçon est l'unité de contenu la plus fine d'un chapitre."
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
            placeholder="Ex. Introduction aux verbes du 1er groupe"
            className={inputClass}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Type de contenu
          </label>
          <div className="grid grid-cols-3 gap-2">
            {TYPE_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const isSelected = type === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  disabled={isEdit}
                  onClick={() => setType(opt.value)}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-center transition-colors ${
                    isSelected
                      ? "border-blue-300 bg-blue-50 text-blue-700"
                      : "border-gray-200 text-gray-500 hover:bg-gray-50"
                  } ${isEdit ? "cursor-not-allowed opacity-60" : ""}`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="text-xs font-medium">{opt.label}</span>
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

        {type === "text" ? (
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Contenu</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={6}
              placeholder="Rédige le contenu de la leçon…"
              className={inputClass}
            />
          </div>
        ) : (
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Fichier {type === "video" ? "vidéo" : "document"}
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept={type === "video" ? "video/*" : ".pdf,.ppt,.pptx,.doc,.docx"}
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="block w-full text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-blue-700 hover:file:bg-blue-100"
            />
            {isEdit && initialLecon?.file_path && !file && (
              <p className="mt-1.5 text-xs text-gray-400">
                Un fichier est déjà associé. Sélectionne-en un nouveau pour le remplacer.
              </p>
            )}
          </div>
        )}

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
            {isSubmitting ? "Enregistrement…" : isEdit ? "Enregistrer" : "Créer la leçon"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
