"use client";

import { useState } from "react";

interface GuestSetupScreenProps {
  onContinue: (displayName: string, mode: "1v1" | "2v2") => void;
  onBack: () => void;
}

export function GuestSetupScreen({
  onContinue,
  onBack,
}: GuestSetupScreenProps) {
  const [name, setName] = useState("Alex");
  const [mode, setMode] = useState<"1v1" | "2v2">("2v2");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onContinue(name.trim() || "Guest", mode);
  };

  return (
    <main className="flex min-h-[100svh] flex-col bg-[var(--surface-canvas)]">
      <header className="border-b border-[var(--border-subtle)] bg-[var(--surface-card)] px-5 pt-14 pb-5">
        <div className="text-[11px] font-bold tracking-wider text-[var(--brand-primary-teal)]">
          TARADINK / GUEST
        </div>
        <h1 className="mt-1 text-[24px] font-extrabold text-[var(--text-primary)]">
          Start without signing in
        </h1>
        <p className="mt-1 text-[13px] font-medium text-[var(--text-muted)]">
          Set up a game now. Your match stays on this device until you decide to
          keep it in an account.
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="flex flex-1 flex-col justify-between p-5"
      >
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="guest-name"
              className="text-[13px] font-bold text-[var(--text-primary)]"
            >
              Your display name
            </label>
            <input
              id="guest-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="min-h-[48px] w-full rounded-[12px] border-[1.5px] border-[var(--brand-primary-teal)] bg-[var(--surface-card)] px-3.5 text-[15px] font-semibold text-[var(--text-primary)]"
            />
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-bold text-[var(--text-primary)]">
              Match format
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  ["1v1", "Singles"],
                  ["2v2", "Doubles"],
                ] as const
              ).map(([value, label]) => {
                const selected = mode === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setMode(value)}
                    className="pressable min-h-[48px] whitespace-nowrap rounded-[12px] px-4 py-3 text-[14px] font-bold"
                    style={{
                      backgroundColor: selected
                        ? "var(--surface-abyssal-teal)"
                        : "var(--surface-card)",
                      color: selected ? "var(--text-inverse)" : "var(--text-primary)",
                      border: selected
                        ? "none"
                        : "1px solid var(--border-subtle)",
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4">
            <div className="text-[14px] font-bold text-[var(--text-primary)]">
              Guest scoring
            </div>
            <p className="mt-1 text-[13px] font-medium text-[var(--text-muted)]">
              You’re the scorekeeper on this device. Guest games do not affect
              club standings.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="submit"
            className="pressable min-h-[50px] w-full whitespace-nowrap rounded-[14px] bg-[var(--accent-optic-volt)] px-4 py-3 text-[15px] font-bold text-[var(--text-on-accent)]"
          >
            Continue to match setup
          </button>
          <button
            type="button"
            onClick={onBack}
            className="pressable min-h-[48px] w-full whitespace-nowrap rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-2.5 text-[14px] font-bold text-[var(--text-primary)]"
          >
            Back to sign in
          </button>
        </div>
      </form>
    </main>
  );
}
