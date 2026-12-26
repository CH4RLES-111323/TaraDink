"use client";

import { useState } from "react";
import type { LiveMatchState } from "@/lib/types";

interface ScoreScreenProps {
  match: LiveMatchState;
  draftMatch: LiveMatchState | null;
  onUpdateMatch: (next: LiveMatchState) => void;
  onSaveDraft: (draft: LiveMatchState) => void;
  onResumeDraft: () => void;
  onDiscardDraft: () => void;
  onCompleteMatch: (finalMatch: LiveMatchState) => void;
}

export function ScoreScreen({
  match,
  draftMatch,
  onUpdateMatch,
  onSaveDraft,
  onResumeDraft,
  onDiscardDraft,
  onCompleteMatch,
}: ScoreScreenProps) {
  const [history, setHistory] = useState<LiveMatchState[]>([]);
  const [quickMode, setQuickMode] = useState(false);
  const [quickA, setQuickA] = useState(String(match.scoreA));
  const [quickB, setQuickB] = useState(String(match.scoreB));

  const formatTwo = (n: number) => String(n).padStart(2, "0");

  const pushUpdate = (next: LiveMatchState) => {
    setHistory((prev) => [...prev.slice(-20), match]);
    onUpdateMatch({ ...next, updatedAt: new Date().toISOString() });
  };

  const handlePoint = (team: "A" | "B") => {
    if (team === "A") {
      if (match.servingTeam === "A") {
        pushUpdate({ ...match, scoreA: match.scoreA + 1 });
      } else {
        // Receiving team won rally -> Side out or Server 2
        if (match.mode === "2v2" && match.serverNumber === 1) {
          pushUpdate({ ...match, serverNumber: 2 });
        } else {
          pushUpdate({ ...match, servingTeam: "A", serverNumber: 1 });
        }
      }
    } else {
      if (match.servingTeam === "B") {
        pushUpdate({ ...match, scoreB: match.scoreB + 1 });
      } else {
        if (match.mode === "2v2" && match.serverNumber === 1) {
          pushUpdate({ ...match, serverNumber: 2 });
        } else {
          pushUpdate({ ...match, servingTeam: "B", serverNumber: 1 });
        }
      }
    }
  };

  const handleDirectScore = (team: "A" | "B") => {
    // Allow quick direct increment for rally scoring or simplified court-side tap
    handlePoint(team);
  };

  const handleSideOut = () => {
    if (match.mode === "2v2" && match.serverNumber === 1) {
      pushUpdate({ ...match, serverNumber: 2 });
    } else {
      pushUpdate({
        ...match,
        servingTeam: match.servingTeam === "A" ? "B" : "A",
        serverNumber: 1,
      });
    }
  };

  const handleUndo = () => {
    const prev = history[history.length - 1];
    if (!prev) return;
    setHistory((h) => h.slice(0, -1));
    onUpdateMatch(prev);
  };

  const handleConfirmBet = () => {
    if (!match.bet) return;
    pushUpdate({
      ...match,
      bet: { ...match.bet, confirmedA: true, confirmedB: true },
    });
  };

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const a = Math.max(0, Number.parseInt(quickA, 10) || 0);
    const b = Math.max(0, Number.parseInt(quickB, 10) || 0);
    onCompleteMatch({
      ...match,
      scoreA: a,
      scoreB: b,
      status: "completed",
      updatedAt: new Date().toISOString(),
    });
  };

  const calloutScore =
    match.servingTeam === "A"
      ? `${formatTwo(match.scoreA)}–${formatTwo(match.scoreB)}–${match.serverNumber}`
      : `${formatTwo(match.scoreB)}–${formatTwo(match.scoreA)}–${match.serverNumber}`;

  const canFinish =
    (match.scoreA >= match.targetScore || match.scoreB >= match.targetScore) &&
    Math.abs(match.scoreA - match.scoreB) >= 2;

  return (
    <div className="flex flex-1 flex-col">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--surface-card)] px-5 pt-12 pb-3.5">
        <span className="text-[18px] font-extrabold tracking-tight text-[var(--text-primary)]">
          {match.courtName} · {match.mode}
        </span>
        <span className="whitespace-nowrap rounded-full border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-3 py-1 text-[12px] font-semibold text-[var(--brand-primary-teal)]">
          Scorer: {match.scorerName}
        </span>
      </header>

      <div className="flex flex-1 flex-col gap-3.5 p-4">
        {/* Draft Recovery Banner */}
        {draftMatch && (
          <div className="flex flex-col gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3.5">
            <div className="text-[13px] font-bold text-[var(--text-primary)]">
              Unfinished match draft ({draftMatch.scoreA}–{draftMatch.scoreB} at{" "}
              {draftMatch.courtName})
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onResumeDraft}
                className="pressable min-h-[36px] flex-1 whitespace-nowrap rounded-[8px] bg-[var(--brand-primary-teal)] px-3 text-[12px] font-bold text-white"
              >
                Resume Draft
              </button>
              <button
                type="button"
                onClick={onDiscardDraft}
                className="pressable min-h-[36px] whitespace-nowrap rounded-[8px] border border-[var(--border-subtle)] px-3 text-[12px] font-semibold text-[var(--text-muted)]"
              >
                Discard
              </button>
            </div>
          </div>
        )}

        {/* Bet Game Banner */}
        {match.bet && (
          <div className="flex items-center justify-between gap-2 rounded-[12px] bg-[var(--status-soft-apricot)] px-3.5 py-2.5">
            <span className="truncate text-[13px] font-bold text-[var(--status-deep-rust)]">
              {match.bet.confirmedA && match.bet.confirmedB
                ? `Bet Confirmed: ${match.bet.label}`
                : `Confirm Bet: ${match.bet.label}`}
            </span>
            {match.bet.confirmedA && match.bet.confirmedB ? (
              <span className="tabular-nums whitespace-nowrap text-[12px] font-bold text-[var(--status-deep-rust)]">
                +{match.bet.bonusPoints} pts
              </span>
            ) : (
              <button
                type="button"
                onClick={handleConfirmBet}
                className="pressable min-h-[28px] whitespace-nowrap rounded-full bg-[var(--status-burnt-coral)] px-2.5 text-[11px] font-bold text-white"
              >
                Confirm
              </button>
            )}
          </div>
        )}

        {!quickMode ? (
          <>
            {/* High-Contrast Scoreboard */}
            <section className="flex flex-col gap-4 rounded-[16px] bg-[var(--surface-abyssal-teal)] p-5">
              <div className="inline-flex self-start rounded-full px-3 py-1.5" style={{ backgroundColor: "rgba(255,255,255,0.12)" }}>
                <span className="tabular-nums text-[12px] font-bold text-[var(--accent-crisp-mint)]">
                  SERVING: TEAM {match.servingTeam} · SERVER #{match.serverNumber} ({calloutScore})
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 py-1">
                <div className="flex min-w-0 flex-1 flex-col items-center">
                  <span className="tabular-nums text-[64px] font-extrabold leading-none text-[var(--accent-optic-volt)]">
                    {formatTwo(match.scoreA)}
                  </span>
                  <span className="mt-2 truncate text-[14px] font-bold text-white">
                    {match.teamAName}
                  </span>
                </div>

                <span className="text-[40px] font-bold text-white/40">:</span>

                <div className="flex min-w-0 flex-1 flex-col items-center">
                  <span className="tabular-nums text-[64px] font-extrabold leading-none text-white">
                    {formatTwo(match.scoreB)}
                  </span>
                  <span className="mt-2 truncate text-[14px] font-bold text-white">
                    {match.teamBName}
                  </span>
                </div>
              </div>
            </section>

            {/* Tap Controls (Instant response, >= 44px court-side touch targets) */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleDirectScore("A")}
                className="pressable flex min-h-[88px] flex-col items-center justify-center gap-1 rounded-[14px] bg-[var(--brand-primary-teal)] px-4 py-5 text-white"
              >
                <span className="text-[18px] font-extrabold">+1 Point</span>
                <span className="truncate text-[12px] font-medium text-white/90">
                  {match.teamAName}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleDirectScore("B")}
                className="pressable flex min-h-[88px] flex-col items-center justify-center gap-1 rounded-[14px] border-[1.5px] border-[var(--text-primary)] bg-[var(--surface-card)] px-4 py-5"
              >
                <span className="text-[18px] font-extrabold text-[var(--text-primary)]">
                  +1 Point
                </span>
                <span className="truncate text-[12px] font-medium text-[var(--text-muted)]">
                  {match.teamBName}
                </span>
              </button>
            </div>

            {/* Secondary Controls */}
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={handleUndo}
                disabled={history.length === 0}
                className="pressable min-h-[44px] whitespace-nowrap rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-[13px] font-semibold text-[var(--text-primary)] disabled:opacity-45"
              >
                Undo Point
              </button>
              <button
                type="button"
                onClick={handleSideOut}
                className="pressable min-h-[44px] whitespace-nowrap rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-[13px] font-semibold text-[var(--text-primary)]"
              >
                Side Out
              </button>
              <button
                type="button"
                onClick={() => onSaveDraft({ ...match, status: "draft" })}
                className="pressable min-h-[44px] whitespace-nowrap rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-[13px] font-semibold text-[var(--text-primary)]"
              >
                Save Draft
              </button>
            </div>

            {canFinish && (
              <button
                type="button"
                onClick={() =>
                  onCompleteMatch({
                    ...match,
                    status: "completed",
                    updatedAt: new Date().toISOString(),
                  })
                }
                className="pressable min-h-[48px] w-full whitespace-nowrap rounded-[12px] bg-[var(--accent-optic-volt)] px-4 py-3 text-[15px] font-extrabold text-[var(--text-on-accent)]"
              >
                Finish & Save Match ({match.scoreA}–{match.scoreB})
              </button>
            )}
          </>
        ) : (
          /* Quick Final-Score Entry */
          <form
            onSubmit={handleQuickSubmit}
            className="flex flex-col gap-4 rounded-[16px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5"
          >
            <h2 className="text-[16px] font-extrabold text-[var(--text-primary)]">
              Quick Final-Score Entry
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] font-bold text-[var(--text-muted)]">
                  {match.teamAName}
                </label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={quickA}
                  onChange={(e) => setQuickA(e.target.value)}
                  className="tabular-nums min-h-[54px] w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-3 text-center text-[26px] font-extrabold text-[var(--text-primary)]"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] font-bold text-[var(--text-muted)]">
                  {match.teamBName}
                </label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={quickB}
                  onChange={(e) => setQuickB(e.target.value)}
                  className="tabular-nums min-h-[54px] w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-3 text-center text-[26px] font-extrabold text-[var(--text-primary)]"
                />
              </div>
            </div>
            <button
              type="submit"
              className="pressable min-h-[48px] w-full whitespace-nowrap rounded-[12px] bg-[var(--brand-primary-teal)] px-4 py-3 text-[15px] font-bold text-white"
            >
              Save Final Score
            </button>
          </form>
        )}

        {/* Mode Switch */}
        <button
          type="button"
          onClick={() => {
            setQuickA(String(match.scoreA));
            setQuickB(String(match.scoreB));
            setQuickMode((v) => !v);
          }}
          className="pressable mt-auto flex min-h-[44px] items-center justify-between rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3.5 py-2.5"
        >
          <span className="text-[12px] font-medium text-[var(--text-muted)]">
            {quickMode
              ? "Back to live point-by-point scoreboard"
              : "Already finished? Switch to Quick Log"}
          </span>
          <span className="whitespace-nowrap text-[12px] font-bold text-[var(--brand-primary-teal)]">
            {quickMode ? "Live Mode →" : "Quick Log →"}
          </span>
        </button>
      </div>
    </div>
  );
}
