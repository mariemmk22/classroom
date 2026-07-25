"use client";

import { IconGraduationCap } from "@/components/ui/icons";
import { MfaSettingsCard } from "@/components/settings/MfaSettingsCard";
import { useAuth } from "@/hooks/useAuth";

export default function TeacherSettingsPage() {
  const { user } = useAuth();

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <h1 className="text-xl font-bold text-gray-900">Paramètres</h1>

      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0F2E64] text-amber-400">
            <IconGraduationCap className="h-6 w-6" />
          </span>
          <div>
            <p className="font-semibold text-gray-900">{user?.full_name || "Enseignant"}</p>
            <p className="text-sm text-gray-500">{user?.email}</p>
          </div>
        </div>
      </div>

      <MfaSettingsCard />
    </div>
  );
}
