import type { ReactNode } from "react";

import { RequireRole } from "@/components/auth/RequireRole";
import { TeacherShell } from "@/components/layout/TeacherShell";

export default function TeacherLayout({ children }: { children: ReactNode }) {
  return (
    <RequireRole role="teacher">
      <TeacherShell>{children}</TeacherShell>
    </RequireRole>
  );
}
