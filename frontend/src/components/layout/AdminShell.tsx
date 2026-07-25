"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { AdminSidebar } from "@/components/layout/AdminSidebar";
import { MobileTopBar } from "@/components/layout/MobileTopBar";
import { useAuth } from "@/hooks/useAuth";

interface AdminShellProps {
  children: ReactNode;
}

export function AdminShell({ children }: AdminShellProps) {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  function handleSignOut() {
    signOut();
    router.push("/login");
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar
        userName={user?.full_name}
        userEmail={user?.email}
        onSignOut={handleSignOut}
        isOpenOnMobile={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-h-screen flex-1 flex-col lg:min-w-0">
        <MobileTopBar onOpenMenu={() => setMobileOpen(true)} />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
