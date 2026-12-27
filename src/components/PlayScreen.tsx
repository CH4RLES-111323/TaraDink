"use client";

import { useState } from "react";
import { Plus, QrCode } from "lucide-react";
import type { CourtPlayer, PlayScope, SkillTier } from "@/lib/types";

interface PlayScreenProps {
  scope: PlayScope;
  onToggleScope: (scope: PlayScope) => void;
  players: CourtPlayer[];
  onTogglePair: (playerId: string) => void;
  onAddGuest: (name: string, tier: SkillTier) => void;
  onStartMatch: (options: {
    mode: "1v1" | "2v2";
    courtName: string;
    betLabel: string;
    bonusPoints: number;
  }) => void;
}

const FILTERS: ("All" | SkillTier)[] = ["All", "3.0", "3.5", "4.0+"];

export function PlayScreen({
  scope,
  onToggleScope,
  players,
  onTogglePair,
  onAddGuest,
  onStartMatch,
}: PlayScreenProps) {
  const [looking, setLooking] = useState(true);
  const [skillFilter, setSkillFilter] = useState<"All" | SkillTier>("All");
  const [courtName, setCourtName] = useState("Track 30th Courts");
  const [showGuestForm, setShowGuestForm] = useState(false);
  const [guestName, setGuestName] = useState("");
  const [guestTier, setGuestTier] = useState<SkillTier>("3.5");
  const [betEnabled, setBetEnabled] = useState(false);
  const [betLabel, setBetLabel] = useState("Losers buy Pocari");
  const [confirmingSetup, setConfirmingSetup] = useState(false);
  const [setupFormat, setSetupFormat] = useState<"1v1" | "2v2">("2v2");
  const [targetScore, setTargetScore] = useState<11 | 15 | 21>(11);

  const filteredPlayers =
    skillFilter === "All"
      ? players
      : players.filter((p) => p.skillTier === skillFilter);

  const selectedCount = players.filter((p) => p.selected).length + 1; // +1 includes You
  const matchMode: "1v1" | "2v2" = selectedCount <= 2 ? "1v1" : "2v2";
  const openSpots = setupFormat === "2v2" ? Math.max(0, 4 - selectedCount) : 0;

  const handleGuestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    onAddGuest(guestName.trim(), guestTier);
    setGuestName("");
    setShowGuestForm(false);
  };

  return (
    <div className="flex flex-1 flex-col">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--surface-card)] px-5 pt-12 pb-3.5">
        <span className="text-[22px] font-extrabold tracking-tight text-[var(--text-primary)]">
          TaraDink
        </span>
        <button
          type="button"
          onClick={() =>
            onToggleScope(scope === "BGC Club" ? "Ad-Hoc Court" : "BGC Club")
          }
          className="pressable min-h-[36px] whitespace-nowrap rounded-full border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-3 py-1.5 text-[12px] font-semibold text-[var(--text-primary)]"
        >
          {scope} ▾
        </button>
      </header>

      <div className="flex flex-1 flex-col gap-3.5 p-4">
        {/* Check-In Card */}
        <section className="flex flex-col gap-2.5 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4">
          <div className="flex items-center justify-between gap-2">
            <input
              type="text"
              value={courtName}
              onChange={(e) => setCourtName(e.target.value)}
              aria-label="Court or venue name"
              className="min-w-0 flex-1 bg-transparent text-[16px] font-bold text-[var(--text-primary)] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setLooking((v) => !v)}
              className="pressable min-h-[32px] whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-bold"
              style={{
                backgroundColor: looking
                  ? "var(--accent-crisp-mint)"
                  : "var(--surface-canvas)",
                color: looking ? "var(--text-on-accent)" : "var(--text-muted)",
                border: looking ? "none" : "1px solid var(--border-subtle)",
              }}
            >
              {looking ? "Looking for Game" : "Checked Out"}
            </button>
          </div>
          <div className="flex items-center justify-between text-[12px] font-medium text-[var(--text-muted)]">
            <span className="tabular-nums">
              Checked in · {players.length + 2} players ready · Code: 4829
            </span>
            <QrCode className="h-4 w-4 text-[var(--brand-primary-teal)]" />
          </div>
        </section>

        {/* Skill Filter Row + Guest Add */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((f) => {
              const active = skillFilter === f;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setSkillFilter(f)}
                  className="pressable min-h-[34px] whitespace-nowrap rounded-full px-3.5 py-1 text-[12px] font-semibold"
                  style={{
                    backgroundColor: active
                      ? "var(--surface-abyssal-teal)"
                      : "var(--surface-card)",
                    color: active ? "#FFFFFF" : "var(--text-muted)",
                    border: active ? "none" : "1px solid var(--border-subtle)",
                  }}
                >
                  {f}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => setShowGuestForm((v) => !v)}
            className="pressable flex min-h-[34px] items-center gap-1 whitespace-nowrap rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-1 text-[12px] font-bold text-[var(--brand-primary-teal)]"
          >
            <Plus className="h-3.5 w-3.5" />
            Guest
          </button>
        </div>

        {showGuestForm && (
          <form
            onSubmit={handleGuestSubmit}
            className="flex items-center gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-2.5"
          >
            <input
              type="text"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Walk-in player name"
              className="min-w-0 flex-1 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-2.5 py-1.5 text-[13px] font-medium text-[var(--text-primary)]"
            />
            <select
              value={guestTier}
              onChange={(e) => setGuestTier(e.target.value as SkillTier)}
              aria-label="Guest skill tier"
              className="min-h-[34px] rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-2 text-[12px] font-bold text-[var(--text-primary)]"
            >
              <option value="2.5">2.5</option>
              <option value="3.0">3.0</option>
              <option value="3.5">3.5</option>
              <option value="4.0+">4.0+</option>
            </select>
            <button
              type="submit"
              className="pressable min-h-[34px] whitespace-nowrap rounded-[8px] bg-[var(--brand-primary-teal)] px-3 text-[12px] font-bold text-white"
            >
              Add
            </button>
          </form>
        )}

        <h2 className="text-[14px] font-bold text-[var(--text-muted)]">
          Players at Court ({filteredPlayers.length + 2})
        </h2>

        {/* Player List */}
        <div className="flex flex-col gap-2.5">
          {filteredPlayers.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between gap-3 rounded-[12px] bg-[var(--surface-card)] px-3.5 py-3"
              style={{
                border: p.selected
                  ? "1.5px solid var(--brand-primary-teal)"
                  : "1px solid var(--border-subtle)",
              }}
            >
              <div className="min-w-0">
                <div className="truncate text-[15px] font-bold text-[var(--text-primary)]">
                  {p.name}
                </div>
                <div className="tabular-nums text-[12px] font-medium text-[var(--text-muted)]">
                  Skill {p.skillTier} · {p.readySince}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onTogglePair(p.id)}
                className="pressable min-h-[36px] whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12px] font-bold"
                style={{
                  backgroundColor: p.selected
                    ? "var(--accent-crisp-mint)"
                    : "var(--surface-canvas)",
                  color: p.selected
                    ? "var(--text-on-accent)"
                    : "var(--text-primary)",
                }}
              >
                {p.selected ? "Paired ✓" : "+ Pair"}
              </button>
            </div>
          ))}
        </div>

        {/* Optional Bet Game Toggle */}
        <div className="flex flex-col gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3.5 py-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-bold text-[var(--text-primary)]">
              Attach Friendly Bet Stake
            </span>
            <button
              type="button"
              onClick={() => setBetEnabled((v) => !v)}
              className="pressable min-h-[30px] whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-bold"
              style={{
                backgroundColor: betEnabled
                  ? "var(--status-soft-apricot)"
                  : "var(--surface-canvas)",
                color: betEnabled
                  ? "var(--status-deep-rust)"
                  : "var(--text-muted)",
              }}
            >
              {betEnabled ? "Bet On (+25 pts)" : "Off"}
            </button>
          </div>
          {betEnabled && (
            <input
              type="text"
              value={betLabel}
              onChange={(e) => setBetLabel(e.target.value)}
              placeholder="e.g., Losers buy Pocari"
              aria-label="Friendly bet stake description"
              className="min-h-[38px] w-full rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-2.5 text-[13px] font-medium text-[var(--text-primary)]"
            />
          )}
        </div>

        {/* Sticky Pair Bar */}
        <div className="mt-auto flex items-center justify-between gap-3 rounded-[14px] bg-[var(--surface-abyssal-teal)] px-4 py-3.5">
          <div className="min-w-0">
            <div className="tabular-nums text-[14px] font-bold text-white">
              {selectedCount} / 4 Players Paired
            </div>
            <div className="text-[12px] font-medium text-[var(--accent-crisp-mint)]">
              {matchMode === "1v1" ? "Singles 1v1" : "Doubles 2v2"} ·{" "}
              {betEnabled ? "Bet staged" : "Bet optional"}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setSetupFormat(matchMode);
              setConfirmingSetup(true);
            }}
            className="pressable min-h-[40px] whitespace-nowrap rounded-full bg-[var(--accent-optic-volt)] px-4 py-2 text-[13px] font-bold text-[var(--text-on-accent)]"
          >
            Start Match →
          </button>
        </div>
      </div>

      {/* B1 / B5 Match Setup Confirmation Sheet */}
      {confirmingSetup && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Match setup"
          className="fixed inset-0 z-40 flex items-end justify-center bg-black/60 p-4"
        >
          <div className="flex w-full max-w-[390px] flex-col gap-3.5 rounded-[18px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5">
            <div>
              <div className="text-[11px] font-bold tracking-wider text-[var(--brand-primary-teal)]">
                PLAY / {courtName.toUpperCase()}
              </div>
              <h2 className="mt-1 text-[20px] font-extrabold text-[var(--text-primary)]">
                {openSpots > 0
                  ? `Waiting for ${openSpots} player${openSpots > 1 ? "s" : ""}`
                  : "Confirm the match"}
              </h2>
              <p className="mt-1 text-[12px] font-medium text-[var(--text-muted)]">
                {openSpots > 0
                  ? `${selectedCount} of 4 spots filled. Pair remaining players or switch to singles.`
                  : "Check the teams, rules, and friendly stake before anyone starts scoring."}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ["1v1", "Singles"],
                  ["2v2", "Doubles"],
                ] as const
              ).map(([fmt, lbl]) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setSetupFormat(fmt)}
                  className="pressable min-h-[40px] rounded-[10px] text-[13px] font-bold"
                  style={{
                    backgroundColor:
                      setupFormat === fmt
                        ? "var(--surface-abyssal-teal)"
                        : "var(--surface-canvas)",
                    color:
                      setupFormat === fmt ? "#FFFFFF" : "var(--text-primary)",
                  }}
                >
                  {lbl}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-3.5 py-2.5">
              <span className="text-[12px] font-bold text-[var(--text-muted)]">
                Target score
              </span>
              <div className="flex gap-1.5">
                {([11, 15, 21] as const).map((pts) => (
                  <button
                    key={pts}
                    type="button"
                    onClick={() => setTargetScore(pts)}
                    className="tabular-nums min-h-[30px] rounded-[8px] px-2.5 text-[12px] font-bold"
                    style={{
                      backgroundColor:
                        targetScore === pts
                          ? "var(--brand-primary-teal)"
                          : "var(--surface-card)",
                      color:
                        targetScore === pts ? "#FFFFFF" : "var(--text-primary)",
                    }}
                  >
                    {pts}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setConfirmingSetup(false)}
                className="pressable min-h-[46px] flex-1 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] text-[13px] font-bold text-[var(--text-primary)]"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmingSetup(false);
                  onStartMatch({
                    mode: setupFormat,
                    courtName,
                    betLabel: betEnabled
                      ? betLabel.trim() || "Friendly Stake"
                      : "",
                    bonusPoints: betEnabled ? 25 : 0,
                  });
                }}
                className="pressable min-h-[46px] flex-1 rounded-[12px] bg-[var(--brand-primary-teal)] text-[13px] font-bold text-white"
              >
                Launch Scoreboard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
