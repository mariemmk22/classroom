"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import * as progressService from "@/services/progress-service";

const storageKey = (courseId: number) => `course_progress_${courseId}`;

function loadLocal(courseId: number): Set<number> {
  try {
    const raw = localStorage.getItem(storageKey(courseId));
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as number[]);
  } catch {
    return new Set();
  }
}

function saveLocal(courseId: number, ids: Set<number>) {
  try {
    localStorage.setItem(storageKey(courseId), JSON.stringify([...ids]));
  } catch { /* ignore */ }
}

interface UseCourseProgressResult {
  completedIds: Set<number>;
  isLoading: boolean;
  toggle: (leconId: number) => void;
}

/**
 * Gère la progression de l'étudiant pour un cours.
 * 
 * - Charge depuis l'API au montage (persistance serveur)
 * - Fallback localStorage si l'API échoue
 * - Toggle optimiste immédiat : l'UI répond au premier clic sans attendre
 * - Persiste en arrière-plan (API + localStorage)
 * - Ne revient PAS en arrière si l'API échoue (évite le bug "double clic")
 */
export function useCourseProgress(courseId: number): UseCourseProgressResult {
  const [completedIds, setCompletedIds] = useState<Set<number>>(() => loadLocal(courseId));
  const [isLoading, setIsLoading] = useState(true);
  // Track pending toggles to avoid reverting on API error
  const pendingRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);

    progressService
      .getCourseProgress(courseId)
      .then((ids) => {
        if (!cancelled) {
          const serverSet = new Set(ids);
          setCompletedIds((local) => {
            // Merge: server is source of truth, but keep any pending local changes
            const merged = new Set([...serverSet, ...pendingRef.current]);
            // Remove anything server says is not done (unless pending)
            serverSet.forEach((id) => {
              if (!local.has(id) && !pendingRef.current.has(id)) {
                // server added — keep it
              }
            });
            saveLocal(courseId, merged);
            return merged;
          });
        }
      })
      .catch(() => {
        // API unavailable — keep localStorage state, silently continue
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => { cancelled = true; };
  }, [courseId]);

  const toggle = useCallback((leconId: number) => {
    setCompletedIds((prev) => {
      const wasCompleted = prev.has(leconId);
      const next = new Set(prev);
      wasCompleted ? next.delete(leconId) : next.add(leconId);

      // Track as pending so we don't revert on API error
      pendingRef.current.add(leconId);

      // Persist to localStorage immediately
      saveLocal(courseId, next);

      // Persist to server in background — do NOT revert on failure
      progressService.setLeconCompletion(leconId, !wasCompleted)
        .then(() => {
          pendingRef.current.delete(leconId);
        })
        .catch(() => {
          // Server sync failed — keep local state, remove from pending
          pendingRef.current.delete(leconId);
        });

      return next;
    });
  }, [courseId]);

  return { completedIds, isLoading, toggle };
}
