"use client";

import { useState } from "react";
import type { SkillTier } from "@/lib/types";

interface OnboardingScreenProps {
  initialName: string;
  initialTier: SkillTier;
  onComplete: (displayName: string, skillTier: SkillTier) => void;
}

const TIERS: { tier: SkillTier; title: string; desc: string }[] = [
  { tier: "2.5", title: "2.5 · Beginner", desc: "Learning rules & rallies" },
  { tier: "3.0", title: "3.0 · Intermediate", desc: "Consistent dinks & serves" },
  { tier: "3.5", title: "3.5 · Competitive", desc: "Third-shot drops & strategy" },
  { tier: "4.0+", title: "4.0+ · Advanced", desc: "Tournament / high pace" },
];

export function OnboardingScreen({
  initialName,
  initialTier,
  onComplete,
}: OnboardingScreenProps) {
  const [name, setName] = useState(initialName);
  const [tier, setTier] = useState<SkillTier>(initialTier);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete(name.trim() || "Player", tier);
  };

  return (
    <main className="flex min-h-[100svh] flex-col bg-[var(--surface-canvas)]">
      <header className="border-b border-[var(--border-subtle)] bg-[var(--surface-card)] px-5 pt-14 pb-5">
        <h1 className="text-[22px] font-extrabold tracking-tight text-[var(--text-primary)]">
          Quick Court Profile
        </h1>
        <p className="mt-1.5 text-[13px] font-medium text-[var(--text-muted)]">
          Just 2 things so players can pair with you at the right level.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="flex flex-1 flex-col justify-between p-5">
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="display-name"
              className="text-[13px] font-bold text-[var(--text-primary)]"
            >
              Display Name
            </label>
            <input
              id="display-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex D."
              required
              className="min-h-[48px] w-full rounded-[12px] border-[1.5px] border-[var(--brand-primary-teal)] bg-[var(--surface-card)] px-3.5 text-[15px] font-semibold text-[var(--text-primary)]"
            />
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-bold text-[var(--text-primary)]">
              Self-Reported Skill Tier
            </span>
            <div className="flex flex-col gap-2.5">
              {TIERS.map(({ tier: value, title, desc }) => {
                const selected = tier === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setTier(value)}
                    className="pressable flex min-h-[60px] w-full items-center justify-between rounded-[12px] px-3.5 py-3 text-left"
                    style={{
                      backgroundColor: selected
                        ? "var(--surface-abyssal-teal)"
                        : "var(--surface-card)",
                      border: selected
                        ? "1px solid var(--surface-abyssal-teal)"
                        : "1px solid var(--border-subtle)",
                    }}
                  >
                    <div className="min-w-0">
                      <div
                        className="text-[14px] font-bold"
                        style={{
                          color: selected ? "var(--text-inverse)" : "var(--text-primary)",
                        }}
                      >
                        {title}
                      </div>
                      <div
                        className="text-[12px] font-medium"
                        style={{
                          color: selected
                            ? "rgba(255,255,255,0.72)"
                            : "var(--text-muted)",
                        }}
                      >
                        {desc}
                      </div>
                    </div>
                    {selected && (
                      <span className="whitespace-nowrap text-[12px] font-bold text-[var(--accent-optic-volt)]">
                        Selected
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="pressable mt-6 min-h-[50px] w-full whitespace-nowrap rounded-[12px] bg-[var(--brand-primary-teal)] px-4 py-3.5 text-[15px] font-bold text-white"
        >
          Enter TaraDink
        </button>
      </form>
    </main>
  );
}
