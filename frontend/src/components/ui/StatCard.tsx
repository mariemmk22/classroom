import type { ReactNode } from "react";

type StatTone = "blue" | "green" | "amber" | "purple";

const toneClasses: Record<StatTone, { icon: string; ring: string }> = {
  blue: { icon: "bg-blue-50 text-blue-600", ring: "ring-blue-100" },
  green: { icon: "bg-emerald-50 text-emerald-600", ring: "ring-emerald-100" },
  amber: { icon: "bg-amber-50 text-amber-600", ring: "ring-amber-100" },
  purple: { icon: "bg-violet-50 text-violet-600", ring: "ring-violet-100" },
};

interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  tone?: StatTone;
}

export function StatCard({ icon, label, value, hint, tone = "blue" }: StatCardProps) {
  const t = toneClasses[tone];
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
      <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ring-1 ${t.icon} ${t.ring}`}>
        <span className="h-5 w-5">{icon}</span>
      </div>
      <p className="mt-3 text-sm text-gray-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-gray-900">{value}</p>
      {hint ? <p className="mt-1 text-xs font-medium text-gray-400">{hint}</p> : null}
    </div>
  );
}
