"use client";

import { UsersTable } from "@/components/admin/UsersTable";

export default function AdminUsersPage() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Utilisateurs</h1>
        <p className="mt-1 text-sm text-gray-500">
          Gérez les comptes et les accès de tous les utilisateurs de la plateforme.
        </p>
      </div>
      <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-100 sm:p-6">
        <UsersTable />
      </div>
    </div>
  );
}
