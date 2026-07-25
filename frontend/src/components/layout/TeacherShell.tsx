"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { MobileTopBar } from "@/components/layout/MobileTopBar";
import { Sidebar } from "@/components/layout/Sidebar";
import { useAuth } from "@/hooks/useAuth";
import { useMyCourses } from "@/hooks/useMyCourses";

interface TeacherShellProps {
  children: ReactNode;
}

export function TeacherShell({ children }: TeacherShellProps) {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { courses, isLoading } = useMyCourses();
  const [mobileOpen, setMobileOpen] = useState(false);

  function handleSignOut() {
    signOut();
    router.push("/login");
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar
        role="teacher"
        courses={courses.map((c) => ({
          id: c.id,
          title: c.title,
          isPublished: c.is_published,
        }))}
        isLoadingCourses={isLoading}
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
