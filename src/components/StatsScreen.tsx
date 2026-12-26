"use client";

import { useState } from "react";
import type { BetIOU, PlayerProfile } from "@/lib/types";

interface StatsScreenProps {
  profile: PlayerProfile;
  ious: BetIOU[];
  onToggleSettle: (iouId: string) => void;
}

type StatsSegment = "stakes" | "rating" | "ledger";

export function StatsScreen({
  profile,
  ious,
  onToggleSettle,
}: StatsScreenProps) {
  const [segment, setSegment] = useState<StatsSegment>("stakes");

  const leaderboard = [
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

  const unsettledCount = ious.filter((i) => !i.settled).length;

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
                className="pressable min-h-[36px] whitespace-nowrap rounded-[9px] px-2 text-[12px]"
                style={{
                  backgroundColor: active
                    ? "var(--surface-abyssal-teal)"
                    : "transparent",
                  color: active ? "#FFFFFF" : "var(--text-muted)",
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
            <h2 className="text-[14px] font-bold text-[var(--text-muted)]">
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
                          color: row.isMe ? "#FFFFFF" : "var(--text-primary)",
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

        {/* Bet Game IOUs */}
        <h2 className="text-[14px] font-bold text-[var(--text-muted)]">
          Bet Game IOUs ({unsettledCount} Unsettled)
        </h2>

        <div className="flex flex-col gap-2.5">
          {ious.map((iou) => {
            const title =
              iou.direction === "owed_to_you"
                ? `${iou.counterparty} owes You`
                : `You owe ${iou.counterparty}`;
            const isSettleCta = iou.direction === "owed_to_you" && !iou.settled;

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
                  onClick={() => onToggleSettle(iou.id)}
                  className="pressable min-h-[34px] whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12px] font-bold"
                  style={{
                    backgroundColor: iou.settled
                      ? "var(--accent-crisp-mint)"
                      : isSettleCta
                        ? "var(--status-burnt-coral)"
                        : "var(--status-soft-apricot)",
                    color: iou.settled
                      ? "var(--text-on-accent)"
                      : isSettleCta
                        ? "#FFFFFF"
                        : "var(--status-deep-rust)",
                  }}
                >
                  {iou.settled
                    ? "Settled ✓"
                    : isSettleCta
                      ? "Settle"
                      : "Mark Paid"}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
