"use client";

import { useCallback, useEffect, useState } from "react";

import * as adminService from "@/services/admin-service";
import type { User } from "@/types/auth";

export function useAdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<number | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setUsers(await adminService.listUsers());
    } catch {
      setError("Impossible de charger les utilisateurs.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const toggleActive = useCallback(async (user: User) => {
    setPendingId(user.id);
    try {
      const updated = user.is_active
        ? await adminService.suspendUser(user.id)
        : await adminService.activateUser(user.id);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    } finally {
      setPendingId(null);
    }
  }, []);

  return { users, isLoading, error, pendingId, toggleActive, refresh };
}
