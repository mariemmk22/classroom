"use client";

import { useEffect, useState } from "react";

import * as courseService from "@/services/course-service";
import { countChapitres, countLecons, type Course } from "@/types/course";

export interface CourseCounts {
  modules: number;
  chapitres: number;
  lecons: number;
}

/**
 * Récupère, en parallèle, le détail de chaque cours pour en déduire le
 * nombre de modules / chapitres / leçons (non fourni par l'endpoint liste).
 * Les résultats arrivent progressivement carte par carte.
 */
export function useCourseCounts(courses: Course[]) {
  const [counts, setCounts] = useState<Record<number, CourseCounts>>({});
  const [loadingIds, setLoadingIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (courses.length === 0) return;

    let cancelled = false;
    const idsToFetch = courses.map((c) => c.id);
    setLoadingIds(new Set(idsToFetch));

    idsToFetch.forEach(async (id) => {
      try {
        const detail = await courseService.getCourseDetail(id);
        if (cancelled) return;
        setCounts((prev) => ({
          ...prev,
          [id]: {
            modules: detail.modules.length,
            chapitres: countChapitres(detail.modules),
            lecons: countLecons(detail.modules),
          },
        }));
      } catch {
        // Silencieux : la carte retombe sur l'affichage par défaut.
      } finally {
        if (!cancelled) {
          setLoadingIds((prev) => {
            const next = new Set(prev);
            next.delete(id);
            return next;
          });
        }
      }
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courses.map((c) => c.id).join(",")]);

  return { counts, loadingIds };
}
