"use client";

import { useState } from "react";
import { Plus, QrCode } from "lucide-react";
import { ModalDialog } from "@/components/ModalDialog";
import type { ClubSession, CourtPlayer, PlayScope, SkillTier } from "@/lib/types";

interface PlayScreenProps {
  scope: PlayScope;
  onToggleScope: (scope: PlayScope) => void;
  players: CourtPlayer[];
  sessions: ClubSession[];
  onToggleRsvp: (sessionId: string) => void;
  onTogglePair: (playerId: string) => void;
  onAddGuest: (name: string, tier: SkillTier) => void;
  onStartMatch: (options: {
    mode: "1v1" | "2v2";
    targetScore: 11 | 15 | 21;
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
  sessions,
  onToggleRsvp,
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

  const pairedPlayers = players.filter((p) => p.selected);
  const selectedCount = pairedPlayers.length + 1; // +1 includes You
  const matchMode: "1v1" | "2v2" = selectedCount <= 2 ? "1v1" : "2v2";
  const openSpots = setupFormat === "2v2" ? Math.max(0, 4 - selectedCount) : 0;
  const partnerFirst = pairedPlayers[0]?.name.split(" ")[0] ?? "Marco";
  const opp1First =
    (setupFormat === "1v1" ? pairedPlayers[0] : pairedPlayers[1])?.name.split(" ")[0] ?? "Ken";
  const opp2First = pairedPlayers[2]?.name.split(" ")[0] ?? "Bea";
  const cannotStartDoubles = setupFormat === "2v2" && openSpots > 0;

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
          className="pressable min-h-[44px] whitespace-nowrap rounded-full border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-3.5 py-1.5 text-[12px] font-semibold text-[var(--text-primary)]"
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
              className="pressable min-h-[44px] whitespace-nowrap rounded-full px-3.5 py-1 text-[11px] font-bold"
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

        {/* Club Session RSVP (PRD §2 & §3) */}
        {scope === "BGC Club" && sessions.length > 0 && (
          <section className="flex items-center justify-between gap-3 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3.5 py-2.5">
            <div className="min-w-0">
              <div className="truncate text-[13px] font-bold text-[var(--text-primary)]">
                {sessions[0].title}
              </div>
              <div className="tabular-nums text-[11px] font-medium text-[var(--text-muted)]">
                {sessions[0].timeLabel} · {sessions[0].goingCount}/{sessions[0].maxPlayers} going
              </div>
            </div>
            <button
              type="button"
              onClick={() => onToggleRsvp(sessions[0].id)}
              className="pressable min-h-[44px] whitespace-nowrap rounded-full px-3.5 py-1 text-[12px] font-bold"
              style={{
                backgroundColor: sessions[0].isGoing
                  ? "var(--accent-crisp-mint)"
                  : "var(--surface-canvas)",
                color: sessions[0].isGoing
                  ? "var(--text-on-accent)"
                  : "var(--text-primary)",
                border: sessions[0].isGoing
                  ? "none"
                  : "1px solid var(--border-subtle)",
              }}
            >
              {sessions[0].isGoing ? "Going ✓" : "RSVP"}
            </button>
          </section>
        )}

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
                  className="pressable min-h-[44px] whitespace-nowrap rounded-full px-3.5 py-1 text-[12px] font-semibold"
                  style={{
                    backgroundColor: active
                      ? "var(--surface-abyssal-teal)"
                      : "var(--surface-card)",
                    color: active ? "var(--text-inverse)" : "var(--text-muted)",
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
            className="pressable flex min-h-[44px] items-center gap-1 whitespace-nowrap rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3.5 py-1 text-[12px] font-bold text-[var(--brand-primary-teal)]"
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
              required
              aria-label="Walk-in guest name"
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Walk-in player name"
              className="min-h-[44px] min-w-0 flex-1 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-2.5 py-1.5 text-[13px] font-medium text-[var(--text-primary)]"
            />
            <select
              value={guestTier}
              onChange={(e) => setGuestTier(e.target.value as SkillTier)}
              aria-label="Guest skill tier"
              className="min-h-[44px] rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-2 text-[12px] font-bold text-[var(--text-primary)]"
            >
              <option value="2.5">2.5</option>
              <option value="3.0">3.0</option>
              <option value="3.5">3.5</option>
              <option value="4.0+">4.0+</option>
            </select>
            <button
              type="submit"
              className="pressable min-h-[44px] whitespace-nowrap rounded-[8px] bg-[var(--brand-primary-teal)] px-3.5 text-[12px] font-bold text-[var(--text-inverse)]"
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
                className="pressable min-h-[44px] whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12px] font-bold"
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
              className="pressable min-h-[44px] whitespace-nowrap rounded-full px-3.5 py-1 text-[11px] font-bold"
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
              className="min-h-[44px] w-full rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-2.5 text-[13px] font-medium text-[var(--text-primary)]"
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
            {matchMode === "2v2" && selectedCount < 4 && (
              <div className="text-[11px] font-bold text-white/90">
                {4 - selectedCount} more player{4 - selectedCount > 1 ? "s" : ""} needed
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              setSetupFormat(matchMode);
              setConfirmingSetup(true);
            }}
            className="pressable min-h-[44px] whitespace-nowrap rounded-full bg-[var(--accent-optic-volt)] px-4 py-2 text-[13px] font-bold text-[var(--text-on-accent)]"
          >
            Match Setup →
          </button>
        </div>
      </div>

      {/* B1 / B5 Full-Screen Match Setup */}
      <ModalDialog
        open={confirmingSetup}
        onClose={() => setConfirmingSetup(false)}
        ariaLabel="Match setup"
        variant="fullscreen"
      >
        <div className="mx-auto flex min-h-[100svh] w-full max-w-[430px] flex-col bg-[var(--surface-canvas)]">
          <header className="border-b border-[var(--border-subtle)] bg-[var(--surface-card)] px-5 pt-14 pb-4">
            <div className="text-[11px] font-bold tracking-wider text-[var(--text-muted)]">
              PLAY / {courtName.toUpperCase()}
            </div>
            <div className="mt-1 text-[18px] font-extrabold text-[var(--text-primary)]">
              Match setup
            </div>
          </header>

          <div className="flex flex-1 flex-col justify-between p-5">
            <div className="flex flex-col gap-3.5">
              <div>
                <h2 className="text-[24px] font-extrabold text-[var(--text-primary)]">
                  {openSpots > 0
                    ? `Waiting for ${openSpots} player${openSpots > 1 ? "s" : ""}`
                    : "Confirm the match"}
                </h2>
                <p className="tabular-nums mt-1 text-[13px] font-medium text-[var(--text-muted)]">
                  {openSpots > 0
                    ? `${selectedCount} of 4 spots filled. Pair the remaining players or switch to singles.`
                    : "Check the teams, rules, and friendly stake before anyone starts scoring."}
                </p>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-[12px] font-bold text-[var(--text-primary)]">
                  Format
                </span>
                <div className="grid grid-cols-2 gap-2.5">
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
                      className="pressable min-h-[46px] rounded-[12px] text-[14px] font-bold"
                      style={{
                        backgroundColor:
                          setupFormat === fmt
                            ? "var(--surface-abyssal-teal)"
                            : "var(--surface-card)",
                        color:
                          setupFormat === fmt
                            ? "var(--text-inverse)"
                            : "var(--text-primary)",
                        border:
                          setupFormat === fmt
                            ? "none"
                            : "1px solid var(--border-subtle)",
                      }}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3.5">
                  <div className="text-[11px] font-medium text-[var(--text-muted)]">
                    Team A
                  </div>
                  <div className="mt-0.5 truncate text-[14px] font-bold text-[var(--text-primary)]">
                    {setupFormat === "1v1" ? "You" : `You & ${partnerFirst}`}
                  </div>
                </div>
                <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3.5">
                  <div className="text-[11px] font-medium text-[var(--text-muted)]">
                    Team B
                  </div>
                  <div className="mt-0.5 truncate text-[14px] font-bold text-[var(--text-primary)]">
                    {cannotStartDoubles
                      ? `${openSpots} spot${openSpots > 1 ? "s" : ""} open`
                      : setupFormat === "1v1"
                        ? opp1First
                        : `${opp1First} & ${opp2First}`}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 text-[13px]">
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Scoring</span>
                  <span className="font-bold text-[var(--text-primary)]">Side-out</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[var(--text-muted)]">Target</span>
                  <div className="flex gap-1">
                    {([11, 15, 21] as const).map((pts) => (
                      <button
                        key={pts}
                        type="button"
                        onClick={() => setTargetScore(pts)}
                        className="tabular-nums min-h-[44px] rounded-[8px] px-2.5 py-1 text-[12px] font-bold"
                        style={{
                          backgroundColor:
                            targetScore === pts
                              ? "var(--surface-abyssal-teal)"
                              : "transparent",
                          color:
                            targetScore === pts
                              ? "var(--text-inverse)"
                              : "var(--text-primary)",
                        }}
                      >
                        {pts} · win by 2
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">First serve</span>
                  <span className="font-bold text-[var(--text-primary)]">Team A · server 2</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Scorekeeper</span>
                  <span className="font-bold text-[var(--text-primary)]">You</span>
                </div>
              </div>

              <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4">
                <div className="text-[13px] font-bold text-[var(--text-primary)]">
                  {betEnabled ? `Friendly stake · ${betLabel}` : "No stake attached"}
                </div>
                <p className="mt-1 text-[12px] font-medium text-[var(--text-muted)]">
                  {betEnabled
                    ? `${betLabel}. All players confirm before start. Casual games can start with no stake.`
                    : "Casual game with no friendly stake. You can attach one on the Play screen."}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 pt-4">
              <button
                type="button"
                disabled={cannotStartDoubles}
                onClick={() => {
                  setConfirmingSetup(false);
                  onStartMatch({
                    mode: setupFormat,
                    targetScore,
                    courtName,
                    betLabel: betEnabled
                      ? betLabel.trim() || "Friendly Stake"
                      : "",
                    bonusPoints: betEnabled ? 25 : 0,
                  });
                }}
                className="pressable min-h-[50px] w-full rounded-[14px] bg-[var(--accent-optic-volt)] text-[15px] font-bold text-[var(--text-on-accent)] disabled:opacity-50"
              >
                {cannotStartDoubles
                  ? `Pair ${openSpots} more player${openSpots > 1 ? "s" : ""} or switch to Singles`
                  : "Start live scoring"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmingSetup(false)}
                className="pressable min-h-[48px] w-full rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[14px] font-bold text-[var(--text-primary)]"
              >
                Back to pairing
              </button>
            </div>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}
