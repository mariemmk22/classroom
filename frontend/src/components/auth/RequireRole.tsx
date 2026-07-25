"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { useAuth } from "@/hooks/useAuth";
import type { UserRole } from "@/types/auth";

const DASHBOARD_BY_ROLE: Record<UserRole, string> = {
  admin: "/admin",
  teacher: "/teacher",
  student: "/student",
};

/**
 * Garde de route côté client : si l'utilisateur connecté n'a pas le bon rôle,
 * il est redirigé vers son propre tableau de bord plutôt que de voir une
 * page qui ne le concerne pas. Le middleware Edge s'occupe déjà de bloquer
 * les visiteurs non authentifiés ; ce composant affine par rôle.
 */
export function RequireRole({ role, children }: { role: UserRole; children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user && user.role !== role) {
      router.replace(DASHBOARD_BY_ROLE[user.role]);
    }
  }, [isLoading, user, role, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-gray-400">
        Vérification de la session…
      </div>
    );
  }

  if (!user || user.role !== role) return null;

  return <>{children}</>;
}
