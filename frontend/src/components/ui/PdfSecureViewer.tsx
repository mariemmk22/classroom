"use client";

import { useEffect, useRef, useState } from "react";

import { IconChevronLeft, IconChevronRight } from "@/components/ui/icons";
import { SecureContent } from "@/components/ui/SecureContent";

interface PdfSecureViewerProps {
  /** Blob URL local (déjà téléchargé via fetch authentifié, voir useLeconFileUrl). */
  blobUrl: string;
  watermarkText?: string | null;
}

/**
 * Affiche un PDF en le dessinant page par page sur un <canvas>, plutôt que
 * via le lecteur PDF natif du navigateur (<iframe>/<embed>). Ça évite
 * complètement la barre d'outils native (bouton "Télécharger", "Imprimer")
 * puisqu'on ne rend que des pixels dans NOTRE DOM — sur lequel les
 * protections de <SecureContent> (clic droit, sélection, raccourcis)
 * s'appliquent réellement (impossible avec un <iframe>, qui a son propre
 * document isolé hors de portée du JS parent).
 */
export function PdfSecureViewer({ blobUrl, watermarkText }: PdfSecureViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [pageNum, setPageNum] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Charge le document PDF depuis le blob URL.
  useEffect(() => {
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const pdfjsLib = await import("pdfjs-dist");
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

        const res = await fetch(blobUrl);
        const arrayBuffer = await res.arrayBuffer();
        const doc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        if (cancelled) return;

        setPdfDoc(doc);
        setNumPages(doc.numPages);
        setPageNum(1);
      } catch {
        if (!cancelled) setError("Impossible d'afficher ce document.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [blobUrl]);

  // Dessine la page courante sur le canvas.
  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;
    let cancelled = false;

    async function renderPage() {
      const page = await pdfDoc.getPage(pageNum);
      if (cancelled) return;
      const canvas = canvasRef.current;
      if (!canvas) return;

      const containerWidth = canvas.parentElement?.clientWidth ?? 800;
      const baseViewport = page.getViewport({ scale: 1 });
      const scale = Math.min(containerWidth / baseViewport.width, 1.6);
      const viewport = page.getViewport({ scale });

      const context = canvas.getContext("2d");
      if (!context) return;
      canvas.width = viewport.width;
      canvas.height = viewport.height;

      await page.render({ canvasContext: context, viewport }).promise;
    }

    renderPage();
    return () => {
      cancelled = true;
    };
  }, [pdfDoc, pageNum]);

  if (error) {
    return (
      <div className="flex h-52 flex-col items-center justify-center gap-2 rounded-xl bg-gray-50 text-sm text-gray-400 ring-1 ring-gray-100">
        {error}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 shadow-sm">
      <SecureContent watermarkText={watermarkText} className="flex justify-center bg-gray-100 py-4">
        {isLoading && (
          <div className="flex h-96 w-full items-center justify-center text-sm text-gray-400">
            Chargement du document…
          </div>
        )}
        <canvas ref={canvasRef} className={isLoading ? "hidden" : "shadow-md"} />
      </SecureContent>

      {numPages > 1 && (
        <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50 px-4 py-2.5">
          <button
            type="button"
            disabled={pageNum <= 1}
            onClick={() => setPageNum((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-30"
          >
            <IconChevronLeft className="h-4 w-4" />
            Précédent
          </button>
          <span className="text-xs font-medium text-gray-500">
            Page {pageNum} / {numPages}
          </span>
          <button
            type="button"
            disabled={pageNum >= numPages}
            onClick={() => setPageNum((p) => Math.min(numPages, p + 1))}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-30"
          >
            Suivant
            <IconChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
