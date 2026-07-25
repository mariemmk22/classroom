"use client";

import { useCallback, useEffect, useState } from "react";

import * as enrollmentService from "@/services/enrollment-service";
import type { EnrollmentWithCourse } from "@/types/enrollment";

interface UseMyEnrollmentsResult {
  enrollments: EnrollmentWithCourse[];
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useMyEnrollments(): UseMyEnrollmentsResult {
  const [enrollments, setEnrollments] = useState<EnrollmentWithCourse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await enrollmentService.listMyEnrollments();
      setEnrollments(data);
    } catch {
      setError("Impossible de charger vos cours pour le moment.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { enrollments, isLoading, error, refresh };
}
