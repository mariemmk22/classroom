"use client";

import { Badge } from "@/components/ui/Badge";
import { IconUsers } from "@/components/ui/icons";
import { RowSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { useAdminUsers } from "@/hooks/useAdminUsers";
import type { UserRole } from "@/types/auth";

const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Admin",
  teacher: "Enseignant",
  student: "Étudiant",
};

const ROLE_TONES: Record<UserRole, "purple" | "green" | "blue"> = {
  admin: "purple",
  teacher: "green",
  student: "blue",
};

function Avatar({ name }: { name: string }) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
      {initials || "?"}
    </span>
  );
}

export function UsersTable() {
  const { users, isLoading, error, pendingId, toggleActive } = useAdminUsers();

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <RowSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (error) {
    return <p className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">{error}</p>;
  }

  if (users.length === 0) {
    return (
      <EmptyState icon={<IconUsers />} title="Aucun utilisateur" description="La plateforme ne compte encore aucun compte." />
    );
  }

  return (
    <div className="overflow-hidden rounded-xl ring-1 ring-gray-100">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
            <th className="px-4 py-3">Utilisateur</th>
            <th className="px-4 py-3">Email</th>
            <th className="px-4 py-3">Rôle</th>
            <th className="px-4 py-3">Statut</th>
            <th className="px-4 py-3 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {users.map((user) => (
            <tr key={user.id} className="transition-colors hover:bg-gray-50">
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <Avatar name={user.full_name || user.email} />
                  <span className="font-medium text-gray-900">
                    {user.full_name || "—"}
                  </span>
                </div>
              </td>
              <td className="px-4 py-3 text-gray-500">{user.email}</td>
              <td className="px-4 py-3">
                <Badge tone={ROLE_TONES[user.role]}>{ROLE_LABELS[user.role]}</Badge>
              </td>
              <td className="px-4 py-3">
                <Badge tone={user.is_active ? "green" : "red"}>
                  {user.is_active ? "✓ Actif" : "✗ Suspendu"}
                </Badge>
              </td>
              <td className="px-4 py-3 text-right">
                <button
                  type="button"
                  onClick={() => toggleActive(user)}
                  disabled={pendingId === user.id}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-50 ${
                    user.is_active
                      ? "border-gray-200 text-gray-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                      : "border-gray-200 text-gray-600 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-600"
                  }`}
                >
                  {pendingId === user.id ? "…" : user.is_active ? "Suspendre" : "Activer"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
