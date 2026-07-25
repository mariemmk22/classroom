"use client";

import { useEffect, useState } from "react";

import { env } from "@/config/env";
import { getAccessToken } from "@/lib/token-storage";

/**
 * Télécharge le fichier d'une leçon via l'endpoint protégé (Bearer token)
 * et retourne une blob URL locale utilisable dans <video src> ou <iframe src>.
 *
 * Pourquoi un blob URL ?
 * Les balises <video> et <iframe> ne peuvent pas envoyer un header
 * Authorization dans leur attribut src. On doit donc :
 *  1. Fetch le fichier avec fetch() + Authorization header
 *  2. Créer un objectURL à partir du blob reçu
 *  3. Passer cet objectURL au composant média
 */
export function useLeconFileUrl(
  courseId: number,
  moduleId: number,
  chapitreId: number,
  leconId: number,
  filePath: string | null | undefined
): { blobUrl: string | null; isLoading: boolean; error: string | null } {
  const [blobUrl, setBlobUrl]   = useState<string | null>(null);
  const [isLoading, setLoading] = useState(false);
  const [error, setError]       = useState<string | null>(null);

  useEffect(() => {
    if (!filePath) {
      setBlobUrl(null);
      setLoading(false);
      setError(null);
      return;
    }

    let objectUrl: string | null = null;
    let cancelled = false;

    async function fetchFile() {
      setLoading(true);
      setError(null);
      setBlobUrl(null);
      try {
        const apiBase = env.NEXT_PUBLIC_API_URL.replace(/\/$/, "");
        const url = `${apiBase}/courses/${courseId}/modules/${moduleId}/chapitres/${chapitreId}/lecons/${leconId}/file`;
        const token = getAccessToken();

        const res = await fetch(url, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });

        if (!res.ok) {
          const msg = res.status === 403
            ? "Accès refusé à ce fichier."
            : res.status === 404
            ? "Fichier introuvable sur le serveur."
            : `Erreur ${res.status} lors du chargement.`;
          throw new Error(msg);
        }

        const blob = await res.blob();
        if (cancelled) return;

        objectUrl = URL.createObjectURL(blob);
        setBlobUrl(objectUrl);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Impossible de charger le fichier.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchFile();

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId, moduleId, chapitreId, leconId, filePath]);

  return { blobUrl, isLoading, error };
}
