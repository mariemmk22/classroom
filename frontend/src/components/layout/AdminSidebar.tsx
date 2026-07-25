"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  IconDashboard,
  IconGraduationCap,
  IconLogOut,
  IconSettings,
  IconShield,
  IconUsers,
  IconX,
} from "@/components/ui/icons";

interface AdminSidebarProps {
  userName?: string | null;
  userEmail?: string;
  onSignOut: () => void;
  isOpenOnMobile: boolean;
  onCloseMobile: () => void;
}

const navItems = [
  { href: "/admin", label: "Vue d'ensemble", icon: IconDashboard, exact: true },
  { href: "/admin/users", label: "Utilisateurs", icon: IconUsers },
  { href: "/admin/settings", label: "Paramètres", icon: IconSettings },
];

export function AdminSidebar({
  userName,
  userEmail,
  onSignOut,
  isOpenOnMobile,
  onCloseMobile,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const initial = (userName || userEmail || "?").trim().charAt(0).toUpperCase();

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <>
      {isOpenOnMobile && (
        <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={onCloseMobile} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-screen w-72 shrink-0 flex-col bg-[#0F2E64] text-white transition-transform lg:sticky lg:top-0 lg:translate-x-0 ${
          isOpenOnMobile ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex items-center gap-3 px-5 py-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400 text-sm font-bold text-[#0F2E64]">
            <IconGraduationCap className="h-5 w-5" />
          </span>
          <div className="flex-1">
            <p className="text-sm font-bold leading-tight text-white">Classroom</p>
            <p className="text-xs leading-tight text-blue-200">Espace Administrateur</p>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-blue-200 hover:bg-white/10 lg:hidden"
          >
            <IconX className="h-5 w-5" />
          </button>
        </div>

        <div className="h-px bg-white/10" />

        {/* Nav */}
        <nav className="flex flex-col gap-1 px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-white/10 text-white"
                    : "text-blue-100/80 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-2 flex items-center gap-2 px-6 text-xs font-medium text-blue-300">
          <IconShield className="h-4 w-4" />
          Accès réservé aux administrateurs
        </div>

        <div className="flex-1" />

        {/* User footer */}
        <div className="border-t border-white/10 p-3">
          <div className="flex items-center gap-3 rounded-xl px-2 py-2">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-400 text-sm font-bold text-[#0F2E64]">
              {initial}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">
                {userName || "Administrateur"}
              </p>
              <p className="truncate text-xs text-blue-300">{userEmail || "Admin"}</p>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              title="Se déconnecter"
              className="shrink-0 rounded-lg p-2 text-blue-200 transition-colors hover:bg-white/10 hover:text-white"
            >
              <IconLogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
