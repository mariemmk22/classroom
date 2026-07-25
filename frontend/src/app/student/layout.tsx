import type { ReactNode } from "react";

import { RequireRole } from "@/components/auth/RequireRole";
import { StudentShell } from "@/components/layout/StudentShell";

export default function StudentLayout({ children }: { children: ReactNode }) {
  return (
    <RequireRole role="student">
      <StudentShell>{children}</StudentShell>
    </RequireRole>
  );
}
