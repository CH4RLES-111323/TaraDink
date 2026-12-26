"use client";

import { BarChart3, ClipboardList, PlayCircle, User } from "lucide-react";
import type { AppTab } from "@/lib/types";

interface BottomNavProps {
  activeTab: AppTab;
  onSelect: (tab: AppTab) => void;
  hasDraft?: boolean;
}

const ITEMS: { id: AppTab; label: string; Icon: typeof PlayCircle }[] = [
  { id: "play", label: "Play", Icon: PlayCircle },
  { id: "score", label: "Score", Icon: ClipboardList },
  { id: "stats", label: "Stats", Icon: BarChart3 },
  { id: "profile", label: "Profile", Icon: User },
];

export function BottomNav({ activeTab, onSelect, hasDraft }: BottomNavProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className="sticky bottom-0 z-30 flex w-full items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      {ITEMS.map(({ id, label, Icon }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onSelect(id)}
            aria-current={isActive ? "page" : undefined}
            className="pressable relative flex min-h-[44px] min-w-[68px] flex-col items-center justify-center gap-1 rounded-[10px] px-3 py-1.5"
            style={{
              backgroundColor: isActive ? "var(--nav-active-bg)" : "transparent",
              color: isActive ? "var(--nav-active-fg)" : "var(--text-muted)",
            }}
          >
            <Icon className="h-[18px] w-[18px]" strokeWidth={isActive ? 2.4 : 1.9} />
            <span className="whitespace-nowrap text-[12px] font-bold leading-none">
              {label}
            </span>
            {id === "score" && hasDraft && (
              <span
                aria-label="Draft saved"
                className="absolute top-1.5 right-3 h-2 w-2 rounded-full bg-[var(--status-burnt-coral)]"
              />
            )}
          </button>
        );
      })}
    </nav>
  );
}
