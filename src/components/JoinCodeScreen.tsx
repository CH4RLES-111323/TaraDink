"use client";

import { useState } from "react";
import { lookupJoinCodeInDb } from "@/lib/supabase/api";
import type { LiveMatchState } from "@/lib/types";

interface JoinCodeScreenProps {
  onViewLiveScore: (code: string, remoteMatch?: LiveMatchState) => void;
  onJoinClub: (
    code: string,
    club?: { id: string; name: string; inviteCode: string }
  ) => void;
  onQuickGuest: () => void;
  onBack: () => void;
}

const VALID_CODES = new Set(["4829", "BGC-4829", "BGC4829"]);

export function JoinCodeScreen({
  onViewLiveScore,
  onJoinClub,
  onQuickGuest,
  onBack,
}: JoinCodeScreenProps) {
  const [code, setCode] = useState("4829");
  const [status, setStatus] = useState<"idle" | "checking" | "error" | "accepted">("idle");
  const [acceptedKind, setAcceptedKind] = useState<"match" | "club" | null>(null);
  const [foundMatch, setFoundMatch] = useState<LiveMatchState | undefined>(undefined);
  const [foundClub, setFoundClub] = useState<
    { id: string; name: string; inviteCode: string } | undefined
  >(undefined);

  const handleFind = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = code.trim().toUpperCase();
    setStatus("checking");
    const dbResult = await lookupJoinCodeInDb(normalized);
    if (dbResult?.kind === "match") {
      setFoundMatch(dbResult.match);
      setFoundClub(undefined);
      setAcceptedKind("match");
      setStatus("accepted");
      return;
    }
    if (dbResult?.kind === "club") {
      setFoundMatch(undefined);
      setFoundClub({
        id: dbResult.clubId,
        name: dbResult.clubName,
        inviteCode: dbResult.inviteCode,
      });
      setAcceptedKind("club");
      setStatus("accepted");
      return;
    }
    if (VALID_CODES.has(normalized)) {
      setFoundMatch(undefined);
      setFoundClub(undefined);
      setAcceptedKind(normalized.startsWith("BGC") ? "club" : "match");
      setStatus("accepted");
      return;
    }
    setAcceptedKind(null);
    setStatus("error");
  };

  if (status === "accepted") {
    return (
      <main className="flex min-h-[100svh] flex-col bg-[var(--surface-canvas)]">
        <header className="border-b border-[var(--border-subtle)] bg-[var(--surface-card)] px-5 pt-14 pb-5">
          <div className="text-[11px] font-bold tracking-wider text-[var(--brand-primary-teal)]">
            TARADINK / JOIN
          </div>
          <h1 className="mt-1 text-[24px] font-extrabold text-[var(--text-primary)]">
            Court 2 is ready
          </h1>
          <p className="mt-1 text-[13px] font-medium text-[var(--text-muted)]">
            Track 30th Courts · BGC Club
          </p>
        </header>

        <div className="flex flex-1 flex-col justify-between p-5">
          <div className="flex flex-col gap-4">
            <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4">
              <div className="text-[12px] font-bold text-[var(--text-muted)]">
                Match code
              </div>
              <div className="tabular-nums mt-1 text-[28px] font-extrabold text-[var(--text-primary)]">
                {code.trim().toUpperCase()}
              </div>
              <span className="mt-2 inline-block rounded-full bg-[var(--accent-crisp-mint)] px-3 py-1 text-[11px] font-bold text-[var(--text-on-accent)]">
                Code accepted · doubles match
              </span>
            </div>

            <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4">
              <div className="text-[14px] font-bold text-[var(--text-primary)]">
                Joining as a viewer
              </div>
              <p className="mt-1 text-[13px] font-medium text-[var(--text-muted)]">
                You can follow the score. The host must approve a scorekeeper
                handoff before you can edit it.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => {
                const normalized = code.trim().toUpperCase();
                if (acceptedKind === "club") {
                  onJoinClub(normalized, foundClub);
                } else {
                  onViewLiveScore(normalized, foundMatch);
                }
              }}
              className="pressable min-h-[50px] w-full whitespace-nowrap rounded-[14px] bg-[var(--accent-optic-volt)] px-4 py-3 text-[15px] font-bold text-[var(--text-on-accent)]"
            >
              {acceptedKind === "club" ? "Join club" : "View live score"}
            </button>
            <button
              type="button"
              onClick={() => {
                setStatus("idle");
                setAcceptedKind(null);
                setFoundClub(undefined);
                setFoundMatch(undefined);
              }}
              className="pressable min-h-[48px] w-full whitespace-nowrap rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-3 text-[14px] font-bold text-[var(--text-primary)]"
            >
              Enter a different code
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-[100svh] flex-col bg-[var(--surface-canvas)]">
      <header className="border-b border-[var(--border-subtle)] bg-[var(--surface-card)] px-5 pt-14 pb-5">
        <div className="text-[11px] font-bold tracking-wider text-[var(--brand-primary-teal)]">
          TARADINK / JOIN
        </div>
        <h1 className="mt-1 text-[24px] font-extrabold text-[var(--text-primary)]">
          {status === "error" ? "Code unavailable" : "Join your court"}
        </h1>
        <p className="mt-1 text-[13px] font-medium text-[var(--text-muted)]">
          {status === "error"
            ? "Check the code with your host, or ask for a new invite."
            : "Use the code from your host to find a club invite or live match."}
        </p>
      </header>

      <form
        onSubmit={handleFind}
        className="flex flex-1 flex-col justify-between p-5"
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="join-code-input"
              className="text-[13px] font-bold text-[var(--text-primary)]"
            >
              Match or club invite code
            </label>
            <input
              id="join-code-input"
              type="text"
              autoCapitalize="characters"
              aria-invalid={status === "error"}
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                if (status === "error") setStatus("idle");
              }}
              placeholder="4829 or BGC-4829"
              className="tabular-nums min-h-[52px] w-full rounded-[12px] border-[1.5px] bg-[var(--surface-card)] px-4 text-[20px] font-extrabold text-[var(--text-primary)]"
              style={{
                borderColor:
                  status === "error"
                    ? "var(--status-burnt-coral)"
                    : "var(--brand-primary-teal)",
              }}
            />
            {status === "error" ? (
              <p className="rounded-[10px] bg-[var(--status-soft-apricot)] px-3 py-2 text-[12px] font-bold text-[var(--status-deep-rust)]">
                This code is invalid or expired. Try 4829 or BGC-4829.
              </p>
            ) : (
              <p className="text-[12px] font-medium text-[var(--text-muted)]">
                Match codes have four digits. Club codes may include letters.
              </p>
            )}
          </div>

          <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4">
            <div className="text-[14px] font-bold text-[var(--text-primary)]">
              Joining as a guest?
            </div>
            <p className="mt-1 text-[13px] font-medium text-[var(--text-muted)]">
              You can view a match if the host allows it. Only the assigned
              scorekeeper can edit the score.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="submit"
            disabled={status === "checking"}
            className="pressable min-h-[50px] w-full whitespace-nowrap rounded-[14px] bg-[var(--accent-optic-volt)] px-4 py-3 text-[15px] font-bold text-[var(--text-on-accent)] disabled:opacity-60"
          >
            {status === "checking"
              ? "Checking code..."
              : status === "error"
                ? "Try another code"
                : "Find invite or match"}
          </button>
          <button
            type="button"
            onClick={status === "error" ? onQuickGuest : onBack}
            className="pressable min-h-[48px] w-full whitespace-nowrap rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-3 text-[14px] font-bold text-[var(--text-primary)]"
          >
            {status === "error" ? "Quick Score as guest" : "Back to sign in"}
          </button>
        </div>
      </form>
    </main>
  );
}
