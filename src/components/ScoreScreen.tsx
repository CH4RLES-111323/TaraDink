"use client";

import { useEffect, useState } from "react";
import {
  applyRallyPoint,
  applySideOut,
  formatCallout,
  formatScoreTwo,
  isMatchFinished,
} from "@/lib/scoring";
import type { LiveMatchState } from "@/lib/types";

interface ScoreScreenProps {
  match: LiveMatchState;
  draftMatch: LiveMatchState | null;
  onUpdateMatch: (next: LiveMatchState) => void;
  onSaveDraft: (draft: LiveMatchState) => void;
  onResumeDraft: () => void;
  onDiscardDraft: () => void;
  onCompleteMatch: (finalMatch: LiveMatchState) => void;
  onKeepGuestAccount?: () => void;
  onGoToPlay?: () => void;
}

type ScoreView = "live" | "quick" | "review" | "correct" | "offline-saved" | "confirmed" | "guest-keep";

export function ScoreScreen({
  match,
  draftMatch,
  onUpdateMatch,
  onSaveDraft,
  onResumeDraft,
  onDiscardDraft,
  onCompleteMatch,
  onKeepGuestAccount,
  onGoToPlay,
}: ScoreScreenProps) {
  const [history, setHistory] = useState<LiveMatchState[]>([]);
  const [view, setView] = useState<ScoreView>("live");
  const [quickA, setQuickA] = useState(String(match.scoreA));
  const [quickB, setQuickB] = useState(String(match.scoreB));
  const [quickError, setQuickError] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState(false);
  const [handoffRequested, setHandoffRequested] = useState(false);
  const [lastAction, setLastAction] = useState<{ title: string; detail: string } | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setIsOffline(!window.navigator.onLine);
    const goOff = () => setIsOffline(true);
    const goOn = () => setIsOffline(false);
    window.addEventListener("offline", goOff);
    window.addEventListener("online", goOn);
    return () => {
      window.removeEventListener("offline", goOff);
      window.removeEventListener("online", goOn);
    };
  }, []);

  const formatTwo = formatScoreTwo;

  const pushUpdate = (next: LiveMatchState, title?: string, detail?: string) => {
    setHistory((prev) => [...prev.slice(-20), match]);
    onUpdateMatch({ ...next, updatedAt: new Date().toISOString() });
    if (title && detail) setLastAction({ title, detail });
  };

  const handlePoint = (team: "A" | "B") => {
    if (match.viewerOnly) return;
    const next = applyRallyPoint(match, team);
    const scored = next.scoreA !== match.scoreA || next.scoreB !== match.scoreB;
    pushUpdate(
      next,
      scored ? "Last action · Point added" : "Last action · Serve update",
      `Score ${formatTwo(next.scoreA)}–${formatTwo(next.scoreB)}. Team ${next.servingTeam} serves (Server ${next.serverNumber}).`
    );
  };

  const handleSideOut = () => {
    if (match.viewerOnly) return;
    const next = applySideOut(match);
    pushUpdate(
      next,
      next.servingTeam === match.servingTeam ? "Last action · Server 2" : "Last action · Side out",
      `Team ${next.servingTeam} now serves (Server ${next.serverNumber}).`
    );
  };

  const handleUndo = () => {
    if (match.viewerOnly) return;
    const prev = history[history.length - 1];
    if (!prev) return;
    setHistory((h) => h.slice(0, -1));
    onUpdateMatch(prev);
    setLastAction({
      title: "Last action · Point undone",
      detail: `Score restored to ${formatTwo(prev.scoreA)}–${formatTwo(prev.scoreB)}. Team ${prev.servingTeam} still serves.`,
    });
  };

  const handleConfirmBet = () => {
    if (!match.bet) return;
    pushUpdate({
      ...match,
      bet: { ...match.bet, confirmedA: true, confirmedB: true },
    });
  };

  const openReview = (a: number, b: number) => {
    onUpdateMatch({
      ...match,
      scoreA: a,
      scoreB: b,
      updatedAt: new Date().toISOString(),
    });
    setQuickA(String(a));
    setQuickB(String(b));
    setView("review");
  };

  const handleConfirmFinal = () => {
    const finalState: LiveMatchState = {
      ...match,
      offlineQueued: isOffline,
      status: "completed",
      updatedAt: new Date().toISOString(),
    };
    onCompleteMatch(finalState);
    if (match.isGuestMatch) {
      setView("guest-keep");
    } else if (isOffline) {
      setView("offline-saved");
    } else {
      setView("confirmed");
    }
  };

  const calloutScore = formatCallout(match);
  const canFinish = isMatchFinished(match);

  const winnerName =
    match.scoreA >= match.scoreB ? match.teamAName : match.teamBName;

  // A4: Keep a guest match
  if (view === "guest-keep") {
    return (
      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="flex flex-col gap-4 pt-6">
          <div className="text-[11px] font-bold tracking-wider text-[var(--brand-primary-teal)]">
            TARADINK / GUEST
          </div>
          <h1 className="text-[24px] font-extrabold text-[var(--text-primary)]">
            Keep this result
          </h1>
          <p className="text-[13px] font-medium text-[var(--text-muted)]">
            Sign in to save a personal copy, or keep it on this device and
            decide later.
          </p>
          <div className="flex items-center justify-around rounded-[16px] bg-[var(--surface-abyssal-teal)] p-5 text-center">
            <div>
              <div className="tabular-nums text-[44px] font-extrabold text-[var(--accent-optic-volt)]">
                {formatTwo(match.scoreA)}
              </div>
              <div className="text-[13px] font-bold text-white">
                {match.teamAName}
              </div>
            </div>
            <span className="text-[28px] font-bold text-white/40">:</span>
            <div>
              <div className="tabular-nums text-[44px] font-extrabold text-white">
                {formatTwo(match.scoreB)}
              </div>
              <div className="text-[13px] font-bold text-white">
                {match.teamBName}
              </div>
            </div>
          </div>
          <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3.5 text-[12px] font-medium text-[var(--text-muted)]">
            <strong className="text-[var(--text-primary)]">
              Club standings are unchanged.
            </strong>{" "}
            Saving a guest match to your account adds it to personal history
            only.
          </div>
        </div>
        <div className="flex flex-col gap-2.5">
          {onKeepGuestAccount && (
            <button
              type="button"
              onClick={onKeepGuestAccount}
              className="pressable min-h-[48px] w-full rounded-[12px] bg-[var(--brand-primary-teal)] text-[14px] font-bold text-white"
            >
              Sign in to save personal copy
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setView("live");
              onGoToPlay?.();
            }}
            className="pressable min-h-[46px] w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[14px] font-bold text-[var(--text-primary)]"
          >
            {onGoToPlay ? "Done · Go to Play" : "Keep on this device"}
          </button>
        </div>
      </div>
    );
  }

  // C4 Result saved offline / C5 Result confirmed
  if (view === "offline-saved" || view === "confirmed") {
    const offline = view === "offline-saved";
    return (
      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="flex flex-col gap-4 pt-6">
          <div className="text-[11px] font-bold tracking-wider text-[var(--brand-primary-teal)]">
            {offline ? "SCORE / SYNC PENDING" : "SCORE / SYNCED"}
          </div>
          <h1 className="text-[24px] font-extrabold text-[var(--text-primary)]">
            {offline ? "Saved on this device" : "Result posted"}
          </h1>
          <p className="text-[13px] font-medium text-[var(--text-muted)]">
            {offline
              ? "You can leave this screen. Your confirmed result is queued until you're back online."
              : "The match is in your history and the club standings are updated."}
          </p>

          <div className="flex items-center justify-around rounded-[16px] bg-[var(--surface-abyssal-teal)] p-5 text-center">
            <div>
              <div className="tabular-nums text-[48px] font-extrabold text-[var(--accent-optic-volt)]">
                {formatTwo(match.scoreA)}
              </div>
              <div className="text-[13px] font-bold text-white">
                {match.teamAName}
              </div>
            </div>
            <span className="text-[28px] font-bold text-white/40">:</span>
            <div>
              <div className="tabular-nums text-[48px] font-extrabold text-white">
                {formatTwo(match.scoreB)}
              </div>
              <div className="text-[13px] font-bold text-white">
                {match.teamBName}
              </div>
            </div>
          </div>

          <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 text-[13px]">
            <div className="flex justify-between py-1">
              <span className="text-[var(--text-muted)]">Winner</span>
              <span className="font-bold text-[var(--text-primary)]">
                {winnerName}
              </span>
            </div>
            {match.bet && (
              <div className="flex justify-between py-1">
                <span className="text-[var(--text-muted)]">Stakes points</span>
                <span className="tabular-nums font-bold text-[var(--brand-primary-teal)]">
                  +{match.bet.bonusPoints}
                </span>
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setView("live");
            onGoToPlay?.();
          }}
          className="pressable min-h-[48px] w-full rounded-[12px] bg-[var(--brand-primary-teal)] text-[14px] font-bold text-[var(--text-inverse)]"
        >
          {onGoToPlay ? "Back to Play" : "Back to Scoreboard"}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--surface-card)] px-5 pt-12 pb-3.5">
        <span className="text-[18px] font-extrabold tracking-tight text-[var(--text-primary)]">
          {match.courtName} · {match.mode}
        </span>
        <span className="whitespace-nowrap rounded-full border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-3 py-1 text-[12px] font-semibold text-[var(--brand-primary-teal)]">
          {match.viewerOnly ? "View Only" : `Scorer: ${match.scorerName}`}
        </span>
      </header>

      <div className="flex flex-1 flex-col gap-3.5 p-4">
        {/* Autosave / Offline Status Row */}
        <div className="flex items-center justify-between rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3.5 py-2.5 text-[12px]">
          <span className="font-bold text-[var(--text-primary)]">
            {isOffline ? "Offline mode" : "Autosave on"}
          </span>
          <span
            className="font-semibold"
            style={{
              color: isOffline
                ? "var(--status-deep-rust)"
                : "var(--brand-primary-teal)",
            }}
          >
            {isOffline ? "Saved on device" : "All changes synced"}
          </span>
        </div>

        {/* B3 Resume a saved match */}
        {draftMatch && (
          <div className="flex flex-col gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3.5">
            <div className="text-[11px] font-bold tracking-wider text-[var(--brand-primary-teal)]">
              SCORE / RECOVERY
            </div>
            <div className="text-[14px] font-extrabold text-[var(--text-primary)]">
              Pick up where you left off
            </div>
            <div className="tabular-nums text-[12px] font-medium text-[var(--text-muted)]">
              {draftMatch.courtName} · {draftMatch.scoreA}–{draftMatch.scoreB} ·{" "}
              {draftMatch.mode === "1v1" ? "Singles" : "Doubles"} ·{" "}
              {draftMatch.targetScore}, win by 2
            </div>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={onResumeDraft}
                className="pressable min-h-[44px] flex-1 whitespace-nowrap rounded-[8px] bg-[var(--brand-primary-teal)] px-3 text-[12px] font-bold text-[var(--text-inverse)]"
              >
                Resume Draft
              </button>
              <button
                type="button"
                onClick={onDiscardDraft}
                className="pressable min-h-[44px] whitespace-nowrap rounded-[8px] border border-[var(--border-subtle)] px-3 text-[12px] font-semibold text-[var(--text-muted)]"
              >
                Discard
              </button>
            </div>
          </div>
        )}

        {/* B4 Scorekeeper access (Viewer mode) */}
        {match.viewerOnly && (
          <div className="flex flex-col gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3.5">
            <div className="text-[13px] font-bold text-[var(--text-primary)]">
              Another device is scoring
            </div>
            <p className="text-[12px] font-medium text-[var(--text-muted)]">
              {match.scorerName} is the assigned scorekeeper. The current
              scorekeeper must approve a handoff before you can edit.
            </p>
            <button
              type="button"
              onClick={() => setHandoffRequested(true)}
              className="pressable min-h-[44px] self-start rounded-[10px] bg-[var(--surface-abyssal-teal)] px-3.5 text-[12px] font-bold text-[var(--text-inverse)]"
            >
              {handoffRequested
                ? "Handoff requested ✓"
                : "Request scorekeeper handoff"}
            </button>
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
                className="pressable min-h-[44px] whitespace-nowrap rounded-full bg-[var(--status-burnt-coral)] px-3.5 text-[11px] font-bold text-[var(--text-inverse)]"
              >
                Confirm
              </button>
            )}
          </div>
        )}

        {view === "live" && (
          <>
            {/* High-Contrast Scoreboard */}
            <section className="flex flex-col gap-4 rounded-[16px] bg-[var(--surface-abyssal-teal)] p-5">
              <div
                className="inline-flex self-start rounded-full px-3 py-1.5"
                style={{ backgroundColor: "rgba(255,255,255,0.12)" }}
              >
                <span className="tabular-nums text-[12px] font-bold text-[var(--accent-crisp-mint)]">
                  TEAM {match.servingTeam} SERVES · SERVER #{match.serverNumber}{" "}
                  ({calloutScore})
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

            {/* Tap Controls */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={match.viewerOnly}
                onClick={() => handlePoint("A")}
                className="pressable flex min-h-[88px] flex-col items-center justify-center gap-1 rounded-[14px] bg-[var(--brand-primary-teal)] px-4 py-5 text-white disabled:opacity-50"
              >
                <span className="text-[18px] font-extrabold">+1 · Team A</span>
                <span className="truncate text-[12px] font-medium text-white/90">
                  {match.servingTeam === "A" ? "Serving" : "Side out / +1"}
                </span>
              </button>

              <button
                type="button"
                disabled={match.viewerOnly}
                onClick={() => handlePoint("B")}
                className="pressable flex min-h-[88px] flex-col items-center justify-center gap-1 rounded-[14px] border-[1.5px] border-[var(--text-primary)] bg-[var(--surface-card)] px-4 py-5 disabled:opacity-50"
              >
                <span className="text-[18px] font-extrabold text-[var(--text-primary)]">
                  +1 · Team B
                </span>
                <span className="truncate text-[12px] font-medium text-[var(--text-muted)]">
                  {match.servingTeam === "B" ? "Serving" : "Not serving"}
                </span>
              </button>
            </div>

            {/* Secondary Controls */}
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={handleUndo}
                disabled={history.length === 0 || match.viewerOnly}
                className="pressable min-h-[44px] whitespace-nowrap rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-[13px] font-semibold text-[var(--text-primary)] disabled:opacity-45"
              >
                Undo point
              </button>
              <button
                type="button"
                onClick={handleSideOut}
                disabled={match.viewerOnly}
                className="pressable min-h-[44px] whitespace-nowrap rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-[13px] font-semibold text-[var(--text-primary)] disabled:opacity-45"
              >
                Side out
              </button>
              <button
                type="button"
                onClick={() => {
                  onSaveDraft({ ...match, status: "draft" });
                  setLastAction({
                    title: "Last action · Draft saved",
                    detail: `Saved ${formatTwo(match.scoreA)}–${formatTwo(match.scoreB)} on this device.`,
                  });
                }}
                disabled={match.viewerOnly}
                className="pressable min-h-[44px] whitespace-nowrap rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-[13px] font-semibold text-[var(--text-primary)] disabled:opacity-45"
              >
                Save draft
              </button>
            </div>

            {lastAction && (
              <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3.5 py-2.5">
                <div className="text-[12px] font-bold text-[var(--text-primary)]">
                  {lastAction.title}
                </div>
                <div className="text-[12px] font-medium text-[var(--text-muted)]">
                  {lastAction.detail}
                </div>
              </div>
            )}

            {canFinish && !match.viewerOnly && (
              <button
                type="button"
                onClick={() => openReview(match.scoreA, match.scoreB)}
                className="pressable tabular-nums min-h-[48px] w-full whitespace-nowrap rounded-[12px] bg-[var(--accent-optic-volt)] px-4 py-3 text-[15px] font-extrabold text-[var(--text-on-accent)]"
              >
                Review & Finish ({match.scoreA}–{match.scoreB})
              </button>
            )}
          </>
        )}

        {/* C1 Quick Log / C3 Correct the score */}
        {(view === "quick" || view === "correct") && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const parsedA = Math.max(0, Number.parseInt(quickA, 10) || 0);
              const parsedB = Math.max(0, Number.parseInt(quickB, 10) || 0);
              if (parsedA === parsedB || !isMatchFinished({ ...match, scoreA: parsedA, scoreB: parsedB })) {
                setQuickError(
                  `Enter a finished, non-tied score (target ${match.targetScore}, win by 2).`
                );
                return;
              }
              setQuickError(null);
              openReview(parsedA, parsedB);
            }}
            className="flex flex-1 flex-col justify-between gap-4"
          >
            <div className="flex flex-col gap-3.5">
              <div>
                <div className="text-[11px] font-bold tracking-wider text-[var(--text-muted)]">
                  {view === "quick"
                    ? "SCORE / FINISHED GAME"
                    : "SCORE / RESULT REVIEW"}
                </div>
                <h2 className="mt-1 text-[24px] font-extrabold text-[var(--text-primary)]">
                  {view === "quick"
                    ? "Log a finished game"
                    : "Update the final score"}
                </h2>
                <p className="mt-1 text-[13px] font-medium text-[var(--text-muted)]">
                  {view === "quick"
                    ? "Enter the final score. You'll review the result before it counts."
                    : "Adjust the two totals, then return to review before posting."}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3">
                  <div className="text-[11px] font-medium text-[var(--text-muted)]">
                    Team A
                  </div>
                  <div className="truncate text-[14px] font-bold text-[var(--text-primary)]">
                    {match.teamAName}
                  </div>
                </div>
                <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3">
                  <div className="text-[11px] font-medium text-[var(--text-muted)]">
                    Team B
                  </div>
                  <div className="truncate text-[14px] font-bold text-[var(--text-primary)]">
                    {match.teamBName}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="quick-score-a"
                    className="text-[12px] font-bold text-[var(--text-primary)]"
                  >
                    Team A score
                  </label>
                  <input
                    id="quick-score-a"
                    type="number"
                    min={0}
                    max={30}
                    value={quickA}
                    onChange={(e) => {
                      setQuickA(e.target.value);
                      if (quickError) setQuickError(null);
                    }}
                    className="tabular-nums min-h-[52px] w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3.5 text-[20px] font-extrabold text-[var(--text-primary)]"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="quick-score-b"
                    className="text-[12px] font-bold text-[var(--text-primary)]"
                  >
                    Team B score
                  </label>
                  <input
                    id="quick-score-b"
                    type="number"
                    min={0}
                    max={30}
                    value={quickB}
                    onChange={(e) => {
                      setQuickB(e.target.value);
                      if (quickError) setQuickError(null);
                    }}
                    className="tabular-nums min-h-[52px] w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3.5 text-[20px] font-extrabold text-[var(--text-primary)]"
                  />
                </div>
              </div>
              {quickError && (
                <p
                  role="alert"
                  className="rounded-[10px] bg-[var(--status-soft-apricot)] px-3 py-2 text-[12px] font-bold text-[var(--status-deep-rust)]"
                >
                  {quickError}
                </p>
              )}

              <div className="flex flex-col gap-1.5 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3.5 text-[13px]">
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Rules</span>
                  <span className="font-bold text-[var(--text-primary)]">
                    {match.mode === "1v1" ? "Singles" : "Doubles"} · {match.targetScore}, win by 2
                  </span>
                </div>
                {match.bet && (
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Friendly stake</span>
                    <span className="font-bold text-[var(--text-primary)]">
                      {match.bet.label}
                    </span>
                  </div>
                )}
              </div>

              <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3.5">
                <div className="text-[13px] font-bold text-[var(--text-primary)]">
                  Live draft stays separate
                </div>
                <p className="mt-1 text-[12px] font-medium text-[var(--text-muted)]">
                  Nothing will replace your live draft unless you confirm a
                  result for the same match.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="submit"
                className="pressable min-h-[50px] w-full whitespace-nowrap rounded-[14px] bg-[var(--accent-optic-volt)] px-4 py-3 text-[15px] font-bold text-[var(--text-on-accent)]"
              >
                Review result
              </button>
              <button
                type="button"
                onClick={() => setView("live")}
                className="pressable min-h-[48px] w-full whitespace-nowrap rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-3 text-[14px] font-bold text-[var(--text-primary)]"
              >
                Back to live scoring
              </button>
            </div>
          </form>
        )}

        {/* C2 Review result */}
        {view === "review" && (
          <div className="flex flex-col gap-4 rounded-[16px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5">
            <div>
              <div className="text-[11px] font-bold tracking-wider text-[var(--brand-primary-teal)]">
                SCORE / BEFORE CONFIRMING
              </div>
              <h2 className="mt-1 text-[18px] font-extrabold text-[var(--text-primary)]">
                Confirm the final score
              </h2>
              <p className="mt-1 text-[12px] font-medium text-[var(--text-muted)]">
                Last chance to correct the score before it updates player
                history and club standings.
              </p>
            </div>

            <div className="flex items-center justify-around rounded-[14px] bg-[var(--surface-abyssal-teal)] p-4 text-center">
              <div>
                <div className="tabular-nums text-[40px] font-extrabold text-[var(--accent-optic-volt)]">
                  {formatTwo(match.scoreA)}
                </div>
                <div className="text-[12px] font-bold text-white">
                  {match.teamAName}
                </div>
              </div>
              <span className="text-[24px] font-bold text-white/40">:</span>
              <div>
                <div className="tabular-nums text-[40px] font-extrabold text-white">
                  {formatTwo(match.scoreB)}
                </div>
                <div className="text-[12px] font-bold text-white">
                  {match.teamBName}
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setView("correct")}
                className="pressable min-h-[46px] flex-1 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] text-[13px] font-bold text-[var(--text-primary)]"
              >
                Correct score
              </button>
              <button
                type="button"
                onClick={handleConfirmFinal}
                className="pressable min-h-[46px] flex-1 rounded-[12px] bg-[var(--brand-primary-teal)] text-[13px] font-bold text-white"
              >
                Confirm & Post
              </button>
            </div>
          </div>
        )}

        {/* Mode Switch */}
        {(view === "live" || view === "quick") && (
          <button
            type="button"
            onClick={() => {
              setQuickA(String(match.scoreA));
              setQuickB(String(match.scoreB));
              setView(view === "live" ? "quick" : "live");
            }}
            className="pressable mt-auto flex min-h-[44px] items-center justify-between rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3.5 py-2.5"
          >
            <span className="text-[12px] font-medium text-[var(--text-muted)]">
              {view === "quick"
                ? "Back to live point-by-point scoreboard"
                : "Already finished? Switch to Quick Log"}
            </span>
            <span className="whitespace-nowrap text-[12px] font-bold text-[var(--brand-primary-teal)]">
              {view === "quick" ? "Live Mode →" : "Quick Log →"}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
