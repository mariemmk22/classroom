"use client";

import { useEffect, useState } from "react";

import * as enrollmentService from "@/services/enrollment-service";
import type { TeacherEnrollment } from "@/services/enrollment-service";

interface UseTeacherEnrollmentsResult {
  enrollments: TeacherEnrollment[];
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useTeacherEnrollments(): UseTeacherEnrollmentsResult {
  const [enrollments, setEnrollments] = useState<TeacherEnrollment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    setIsLoading(true);
    setError(null);
    try {
      const data = await enrollmentService.listTeacherEnrollments();
      setEnrollments(data);
    } catch {
      setError("Impossible de charger les inscriptions.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  return { enrollments, isLoading, error, refresh };
}
