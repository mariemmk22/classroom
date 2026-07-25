"use client";

import { useCallback, useEffect, useState } from "react";

import * as courseService from "@/services/course-service";
import type { CourseFull } from "@/types/course";

interface UseCourseDetailResult {
  course: CourseFull | null;
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useCourseDetail(courseId: number): UseCourseDetailResult {
  const [course, setCourse] = useState<CourseFull | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await courseService.getCourseDetail(courseId);
      setCourse(data);
    } catch {
      setError(
        "Impossible de charger ce cours. Vous n'y avez peut-être pas (ou plus) accès."
      );
    } finally {
      setIsLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { course, isLoading, error, refresh };
}
