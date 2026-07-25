"use client";

import { useCallback, useEffect, useState } from "react";

import * as authService from "@/services/auth-service";
import type { User } from "@/types/auth";

interface UseAuthResult {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  signOut: () => void;
}

export function useAuth(): UseAuthResult {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);
    } catch {
      setUser(null);
      setError("Session expirée, veuillez vous reconnecter.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const signOut = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  return { user, isLoading, error, refresh, signOut };
}
