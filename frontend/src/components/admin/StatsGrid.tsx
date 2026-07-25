"use client";

import { IconGraduationCap, IconShield, IconUsers, IconAlertTriangle } from "@/components/ui/icons";
import { CardSkeletonGrid } from "@/components/ui/Skeleton";
import { StatCard } from "@/components/ui/StatCard";
import { useAdminStats } from "@/hooks/useAdminStats";

const ROLE_LABELS: Record<string, string> = {
  admin: "Administrateurs",
  teacher: "Enseignants",
  student: "Étudiants",
};

const ROLE_ICONS: Record<string, typeof IconUsers> = {
  admin: IconShield,
  teacher: IconGraduationCap,
  student: IconUsers,
};

const ROLE_TONES: Record<string, "blue" | "green" | "amber" | "purple"> = {
  admin: "purple",
  teacher: "green",
  student: "blue",
};

export function StatsGrid() {
  const { stats, isLoading, error } = useAdminStats();

  if (isLoading) return <CardSkeletonGrid count={4} />;

  if (error || !stats) {
    return (
      <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
        {error || "Statistiques indisponibles."}
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <StatCard
        icon={<IconUsers />}
        tone="blue"
        label="Total utilisateurs"
        value={stats.total_users}
        hint="Tous rôles confondus"
      />
      {Object.entries(stats.by_role).map(([role, count]) => {
        const Icon = ROLE_ICONS[role] ?? IconUsers;
        return (
          <StatCard
            key={role}
            icon={<Icon />}
            tone={ROLE_TONES[role] ?? "blue"}
            label={ROLE_LABELS[role] ?? role}
            value={count}
          />
        );
      })}
      <StatCard
        icon={<IconAlertTriangle />}
        tone="amber"
        label="Comptes suspendus"
        value={stats.suspended_count}
        hint="Accès désactivé"
      />
    </div>
  );
}
