"use client";

import { useEffect, useMemo, useRef } from "react";

interface SecureContentProps {
  children: React.ReactNode;
  /** Texte du filigrane (ex. nom + email de l'étudiant). Désactive le filigrane si vide. */
  watermarkText?: string | null;
  className?: string;
}

/**
 * Enveloppe tout contenu pédagogique sensible (texte, vidéo, document) avec
 * une couche de protection best-effort :
 *  - bloque le clic droit, la sélection, le copier/couper, le glisser-déposer
 *  - bloque les raccourcis clavier courants de copie/impression/sauvegarde
 *  - superpose un filigrane discret (nom + email de l'étudiant) pour tracer
 *    toute fuite jusqu'à sa source
 *
 * ⚠️ Limite honnête : aucune page web ne peut empêcher une capture d'écran,
 * un enregistrement d'écran ou une photo prise avec un autre appareil — ces
 * actions ont lieu au niveau du système d'exploitation, hors de portée du
 * navigateur. Cette protection vise à retirer les moyens FACILES (clic
 * droit > enregistrer, Ctrl+C, bouton de téléchargement natif) et à
 * dissuader/tracer via le filigrane, pas à rendre la fuite impossible.
 */
export function SecureContent({ children, watermarkText, className = "" }: SecureContentProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    function blockEvent(e: Event) {
      e.preventDefault();
    }

    function blockShortcuts(e: KeyboardEvent) {
      const key = e.key.toLowerCase();
      const ctrlOrCmd = e.ctrlKey || e.metaKey;
      // Copier / couper / sauvegarder / imprimer / "voir la source"
      if (ctrlOrCmd && ["c", "x", "s", "p", "u"].includes(key)) {
        e.preventDefault();
      }
      // Ctrl+Shift+I / F12 : ouverture rapide des DevTools (dissuasion,
      // contournable — ne pas considérer comme une vraie barrière).
      if ((ctrlOrCmd && e.shiftKey && key === "i") || e.key === "F12") {
        e.preventDefault();
      }
    }

    node.addEventListener("contextmenu", blockEvent);
    node.addEventListener("copy", blockEvent);
    node.addEventListener("cut", blockEvent);
    node.addEventListener("dragstart", blockEvent);
    node.addEventListener("selectstart", blockEvent);
    node.addEventListener("keydown", blockShortcuts);

    return () => {
      node.removeEventListener("contextmenu", blockEvent);
      node.removeEventListener("copy", blockEvent);
      node.removeEventListener("cut", blockEvent);
      node.removeEventListener("dragstart", blockEvent);
      node.removeEventListener("selectstart", blockEvent);
      node.removeEventListener("keydown", blockShortcuts);
    };
  }, []);

  return (
    <div ref={ref} className={`relative select-none ${className}`} style={{ WebkitUserSelect: "none" }}>
      {children}
      {watermarkText && <WatermarkOverlay text={watermarkText} />}
    </div>
  );
}

/** Grille de texte semi-transparent, répétée en diagonale sur tout le contenu. */
function WatermarkOverlay({ text }: { text: string }) {
  const tiles = useMemo(() => Array.from({ length: 24 }, (_, i) => i), []);
  return (
    <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      <div className="grid h-[200%] w-[200%] -translate-x-[15%] -translate-y-[15%] rotate-[-20deg] grid-cols-4 gap-x-10 gap-y-16">
        {tiles.map((i) => (
          <span
            key={i}
            className="whitespace-nowrap text-xs font-medium text-gray-900/[0.06]"
          >
            {text}
          </span>
        ))}
      </div>
    </div>
  );
}
