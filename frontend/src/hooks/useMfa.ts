"use client";

import { useCallback, useState } from "react";

import * as authService from "@/services/auth-service";
import type { MfaEnableResult } from "@/types/auth";

export function useMfa() {
  const [data, setData] = useState<MfaEnableResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activate = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await authService.enableMfa();
      setData(result);
      return result;
    } catch {
      setError("Impossible d'activer le MFA. Réessayez.");
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deactivate = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      await authService.disableMfa();
      setData(null);
      return true;
    } catch {
      setError("Impossible de désactiver le MFA. Réessayez.");
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { data, isLoading, error, activate, deactivate };
}
