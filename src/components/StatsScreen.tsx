"use client";

import { useState } from "react";
import { ModalDialog } from "@/components/ModalDialog";
import type { PartnerSynergy } from "@/lib/scoring";
import type { BetIOU, LeaderboardEntry, PlayerProfile } from "@/lib/types";

interface StatsScreenProps {
  profile: PlayerProfile;
  ious: BetIOU[];
  leaderboard?: LeaderboardEntry[];
  partnerSynergy?: PartnerSynergy | null;
  onSettleIou: (iouId: string) => void;
  onDisputeIou: (iouId: string, note: string) => void;
}

type StatsSegment = "stakes" | "rating" | "ledger";

export function StatsScreen({
  profile,
  ious,
  leaderboard: externalLeaderboard,
  partnerSynergy,
  onSettleIou,
  onDisputeIou,
}: StatsScreenProps) {
  const [segment, setSegment] = useState<StatsSegment>("stakes");
  const [activeIou, setActiveIou] = useState<BetIOU | null>(null);
  const [sheetMode, setSheetMode] = useState<"settle" | "dispute">("settle");
  const [disputeNote, setDisputeNote] = useState("I haven't settled this yet.");

  const leaderboard: LeaderboardEntry[] =
    externalLeaderboard && externalLeaderboard.length > 0
      ? externalLeaderboard
      : [
          { rank: "#1", name: "Marco R.", record: "14W–4L · 78%", pts: 420, rating: "3.78", isMe: false },
          {
            rank: "#2",
            name: `You (${profile.displayName})`,
            record: "12W–5L · 71%",
            pts: profile.stakesPoints,
            rating: profile.internalRating.toFixed(2),
            isMe: true,
          },
          { rank: "#3", name: "Bea T.", record: "11W–6L · 65%", pts: 340, rating: "3.55", isMe: false },
        ];

  const pendingCount = ious.filter((i) => i.status === "pending").length;

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--surface-card)] px-5 pt-12 pb-3.5">
        <span className="text-[20px] font-extrabold tracking-tight text-[var(--text-primary)]">
          Stats & Stakes
        </span>
        <span className="text-[12px] font-semibold text-[var(--text-muted)]">
          BGC Club ▾
        </span>
      </header>

      <div className="flex flex-1 flex-col gap-3.5 p-4">
        {/* Segmented Control */}
        <div
          role="tablist"
          aria-label="Stats view"
          className="grid grid-cols-3 gap-1 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-1"
        >
          {(
            [
              ["stakes", "Stakes Board"],
              ["rating", "Skill Rating"],
              ["ledger", "Bet Ledger"],
            ] as const
          ).map(([id, label]) => {
            const active = segment === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSegment(id)}
                className="pressable min-h-[44px] whitespace-nowrap rounded-[9px] px-2 text-[12px]"
                style={{
                  backgroundColor: active
                    ? "var(--surface-abyssal-teal)"
                    : "transparent",
                  color: active ? "var(--text-inverse)" : "var(--text-muted)",
                  fontWeight: active ? 700 : 500,
                }}
              >
                {label}
              </button>
            );
          })}
        </div>

        {segment !== "ledger" && (
          <>
            <h2 className="tabular-nums text-[14px] font-bold text-[var(--text-muted)]">
              {segment === "stakes"
                ? "Club Stakes Leaderboard"
                : "Internal Skill Rating"}
            </h2>
            <div className="flex flex-col gap-2.5">
              {leaderboard.map((row) => (
                <div
                  key={row.rank}
                  className="flex items-center justify-between gap-3 rounded-[12px] px-3.5 py-3"
                  style={{
                    backgroundColor: row.isMe
                      ? "var(--surface-abyssal-teal)"
                      : "var(--surface-card)",
                    border: row.isMe
                      ? "none"
                      : "1px solid var(--border-subtle)",
                  }}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="tabular-nums text-[15px] font-extrabold"
                      style={{
                        color: row.isMe
                          ? "var(--accent-optic-volt)"
                          : "var(--text-muted)",
                      }}
                    >
                      {row.rank}
                    </span>
                    <div className="min-w-0">
                      <div
                        className="truncate text-[14px] font-bold"
                        style={{
                          color: row.isMe ? "var(--text-inverse)" : "var(--text-primary)",
                        }}
                      >
                        {row.name}
                      </div>
                      <div
                        className="tabular-nums text-[12px] font-medium"
                        style={{
                          color: row.isMe
                            ? "rgba(255,255,255,0.72)"
                            : "var(--text-muted)",
                        }}
                      >
                        {row.record}
                      </div>
                    </div>
                  </div>
                  <span
                    className="tabular-nums whitespace-nowrap text-[14px] font-extrabold"
                    style={{
                      color: row.isMe
                        ? "var(--accent-optic-volt)"
                        : "var(--brand-primary-teal)",
                    }}
                  >
                    {segment === "stakes" ? `${row.pts} pts` : row.rating}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}

        {segment !== "ledger" && partnerSynergy && (
          <div className="flex items-center justify-between rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3.5 py-2.5">
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-[var(--text-muted)]">
                Top Partner Synergy
              </div>
              <div className="truncate text-[14px] font-bold text-[var(--text-primary)]">
                {partnerSynergy.partnerName} · {partnerSynergy.wins}W of{" "}
                {partnerSynergy.played}
              </div>
            </div>
            <span className="tabular-nums rounded-full bg-[var(--accent-crisp-mint)] px-3 py-1 text-[12px] font-extrabold text-[var(--text-on-accent)]">
              {partnerSynergy.winRatePct}%
            </span>
          </div>
        )}

        {/* Bet Game IOUs (03 Stats compact pills) vs D1 Bet Ledger (full cards) */}
        <div className="flex items-baseline justify-between">
          <h2 className="tabular-nums text-[14px] font-bold text-[var(--text-muted)]">
            {segment === "ledger"
              ? `Friendly Stakes (${pendingCount} Pending)`
              : `Bet Game IOUs (${pendingCount} Unsettled)`}
          </h2>
          {segment === "ledger" && (
            <span className="text-[11px] font-medium text-[var(--text-muted)]">
              Payments happen outside TaraDink
            </span>
          )}
        </div>

        <div className="flex flex-col gap-2.5">
          {ious.map((iou) => {
            const title =
              iou.direction === "owed_to_you"
                ? `${iou.counterparty} owes you`
                : `You owe ${iou.counterparty}`;
            const isPending = iou.status === "pending";
            const isSettleCta =
              iou.direction === "owed_to_you" && iou.status === "pending";

            if (segment !== "ledger") {
              return (
                <div
                  key={iou.id}
                  className="flex items-center justify-between gap-3 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3.5 py-3"
                >
                  <div className="min-w-0">
                    <div className="truncate text-[14px] font-bold text-[var(--text-primary)]">
                      {title}
                    </div>
                    <div className="tabular-nums text-[12px] font-medium text-[var(--text-muted)]">
                      {iou.stakeLabel} · {iou.dateLabel}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveIou(iou);
                      setSheetMode(iou.status === "settled" ? "dispute" : "settle");
                    }}
                    className="pressable min-h-[44px] whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12px] font-bold"
                    style={{
                      backgroundColor:
                        iou.status === "settled"
                          ? "var(--accent-crisp-mint)"
                          : iou.status === "disputed" || isSettleCta
                            ? "var(--status-burnt-coral)"
                            : "var(--status-soft-apricot)",
                      color:
                        iou.status === "settled"
                          ? "var(--text-on-accent)"
                          : iou.status === "disputed" || isSettleCta
                            ? "var(--text-inverse)"
                            : "var(--status-deep-rust)",
                    }}
                  >
                    {iou.status === "settled"
                      ? "Settled ✓"
                      : iou.status === "disputed"
                        ? "Disputed"
                        : isSettleCta
                          ? "Settle"
                          : "Mark Paid"}
                  </button>
                </div>
              );
            }

            return (
              <button
                key={iou.id}
                type="button"
                onClick={() => {
                  setActiveIou(iou);
                  setSheetMode(iou.status === "settled" ? "dispute" : "settle");
                }}
                className="pressable flex w-full flex-col gap-1 rounded-[14px] px-4 py-3.5 text-left"
                style={{
                  backgroundColor: isPending
                    ? "var(--status-soft-apricot)"
                    : "var(--surface-card)",
                  border: isPending
                    ? "none"
                    : "1px solid var(--border-subtle)",
                }}
              >
                <div
                  className="text-[14px] font-bold"
                  style={{
                    color: isPending
                      ? "var(--status-deep-rust)"
                      : "var(--text-primary)",
                  }}
                >
                  {iou.status === "settled"
                    ? `Settled · ${title}`
                    : iou.status === "disputed"
                      ? `Disputed · ${title}`
                      : `Pending · ${title}`}
                </div>
                <div
                  className="tabular-nums text-[12px] font-medium"
                  style={{
                    color: isPending
                      ? "var(--status-deep-rust)"
                      : "var(--text-muted)",
                  }}
                >
                  {iou.stakeLabel} · {iou.dateLabel}
                  {iou.status === "disputed" && iou.disputeNote
                    ? ` · ${iou.disputeNote}`
                    : ""}
                </div>
              </button>
            );
          })}
        </div>

        {segment === "ledger" && ious.some((i) => i.status === "pending") && (
          <button
            type="button"
            onClick={() => {
              const first = ious.find((i) => i.status === "pending");
              if (first) {
                setActiveIou(first);
                setSheetMode("settle");
              }
            }}
            className="pressable mt-auto min-h-[50px] w-full whitespace-nowrap rounded-[14px] bg-[var(--accent-optic-volt)] px-4 py-3 text-[15px] font-bold text-[var(--text-on-accent)]"
          >
            Record a settlement
          </button>
        )}
      </div>

      {/* D2 Record Settlement / D3 Dispute Settlement Modal */}
      <ModalDialog
        open={Boolean(activeIou)}
        onClose={() => setActiveIou(null)}
        ariaLabel="Bet ledger action"
        variant="sheet"
      >
        {activeIou && (
          <div className="flex w-full max-w-[390px] flex-col gap-3.5 rounded-[18px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5">
            <div>
              <div className="text-[11px] font-bold tracking-wider text-[var(--brand-primary-teal)]">
                STATS / BET LEDGER
              </div>
              <h3 className="mt-1 text-[19px] font-extrabold text-[var(--text-primary)]">
                {sheetMode === "settle"
                  ? "Mark this as settled?"
                  : "Flag a mismatch"}
              </h3>
              <p className="mt-1 text-[12px] font-medium text-[var(--text-muted)]">
                {sheetMode === "settle"
                  ? "Only record this if you've already settled it with the other player. TaraDink does not send money."
                  : "Tell the other player what doesn't match your records. The ledger will label this entry disputed."}
              </p>
            </div>

            <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] p-3 text-[13px]">
              <div className="flex justify-between py-0.5">
                <span className="text-[var(--text-muted)]">Player</span>
                <span className="font-bold text-[var(--text-primary)]">
                  {activeIou.counterparty}
                </span>
              </div>
              <div className="flex justify-between py-0.5">
                <span className="text-[var(--text-muted)]">Item</span>
                <span className="font-bold text-[var(--text-primary)]">
                  {activeIou.stakeLabel}
                </span>
              </div>
              <div className="flex justify-between py-0.5">
                <span className="text-[var(--text-muted)]">Date</span>
                <span className="font-bold text-[var(--text-primary)]">
                  {activeIou.dateLabel}
                </span>
              </div>
            </div>

            {sheetMode === "dispute" && (
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="iou-dispute-note"
                  className="text-[12px] font-bold text-[var(--text-primary)]"
                >
                  What happened?
                </label>
                <input
                  id="iou-dispute-note"
                  type="text"
                  value={disputeNote}
                  onChange={(e) => setDisputeNote(e.target.value)}
                  className="min-h-[44px] w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-3 text-[13px] font-medium text-[var(--text-primary)]"
                />
              </div>
            )}

            <div className="flex gap-2">
              {sheetMode === "settle" ? (
                <>
                  <button
                    type="button"
                    onClick={() => setSheetMode("dispute")}
                    className="pressable min-h-[44px] flex-1 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] text-[13px] font-bold text-[var(--text-primary)]"
                  >
                    Flag Dispute
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSettleIou(activeIou.id);
                      setActiveIou(null);
                    }}
                    className="pressable min-h-[44px] flex-1 rounded-[12px] bg-[var(--brand-primary-teal)] text-[13px] font-bold text-[var(--text-inverse)]"
                  >
                    Confirm Settled
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveIou(null)}
                    className="pressable min-h-[44px] flex-1 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] text-[13px] font-bold text-[var(--text-primary)]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDisputeIou(activeIou.id, disputeNote.trim());
                      setActiveIou(null);
                    }}
                    className="pressable min-h-[44px] flex-1 rounded-[12px] bg-[var(--status-burnt-coral)] text-[13px] font-bold text-[var(--text-inverse)]"
                  >
                    Send dispute
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
