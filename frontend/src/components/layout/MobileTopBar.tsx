"use client";

import { IconGraduationCap, IconMenu } from "@/components/ui/icons";

interface MobileTopBarProps {
  onOpenMenu: () => void;
}

export function MobileTopBar({ onOpenMenu }: MobileTopBarProps) {
  return (
    <div className="sticky top-0 z-20 flex items-center gap-3 border-b border-gray-100 bg-white px-4 py-3 lg:hidden">
      <button
        type="button"
        onClick={onOpenMenu}
        className="rounded-lg p-2 text-gray-600 hover:bg-gray-100"
      >
        <IconMenu className="h-5 w-5" />
      </button>
      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0F2E64] text-amber-400">
        <IconGraduationCap className="h-4 w-4" />
      </span>
      <span className="text-sm font-bold text-gray-900">Classroom</span>
    </div>
  );
}
