"use client";

import { StatsGrid } from "@/components/admin/StatsGrid";
import { UsersTable } from "@/components/admin/UsersTable";
import { useAuth } from "@/hooks/useAuth";

export default function AdminOverviewPage() {
  const { user } = useAuth();

  const today = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0F2E64] to-[#1B4B9C] px-6 py-7 text-white sm:px-8">
        <div className="relative z-10">
          <h1 className="text-xl font-bold sm:text-2xl">
            Bonjour, {user?.full_name || "Administrateur"} 👋
          </h1>
          <p className="mt-1 text-sm capitalize text-blue-200">{today}</p>
        </div>
        <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/5" />
        <div className="pointer-events-none absolute -bottom-16 right-24 h-40 w-40 rounded-full bg-white/5" />
      </div>

      <StatsGrid />

      <div>
        <h2 className="mb-4 text-lg font-semibold text-gray-900">Utilisateurs récents</h2>
        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-100 sm:p-6">
          <UsersTable />
        </div>
      </div>
    </div>
  );
}
