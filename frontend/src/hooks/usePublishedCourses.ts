"use client";

import { useCallback, useEffect, useState } from "react";

import * as courseService from "@/services/course-service";
import type { Course } from "@/types/course";

interface UsePublishedCoursesResult {
  courses: Course[];
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function usePublishedCourses(): UsePublishedCoursesResult {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await courseService.listPublishedCourses();
      setCourses(data);
    } catch {
      setError("Impossible de charger le catalogue des cours.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { courses, isLoading, error, refresh };
}
