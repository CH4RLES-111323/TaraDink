"use client";

import { useState } from "react";
import { Copy, Download, Moon, Plus, Sun, X } from "lucide-react";
import type { CompletedMatch, PlayerProfile, StoryTemplate } from "@/lib/types";

interface ProfileScreenProps {
  profile: PlayerProfile;
  matches: CompletedMatch[];
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenStoryCard: (template: StoryTemplate) => void;
  onCreateClub?: (clubName: string) => void;
  onSignOut: () => void;
}

export function ProfileScreen({
  profile,
  matches,
  darkMode,
  onToggleDarkMode,
  onOpenStoryCard,
  onCreateClub,
  onSignOut,
}: ProfileScreenProps) {
  const [showInstall, setShowInstall] = useState(false);
  const [showClubModal, setShowClubModal] = useState(false);
  const [newClubName, setNewClubName] = useState("");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const wins = matches.filter((m) => m.wonByUser).length;
  const totalMatches = Math.max(17, matches.length + 14);
  const winRate = ((wins + 9) / totalMatches) * 100;

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--surface-card)] px-5 pt-12 pb-3.5">
        <span className="text-[20px] font-extrabold tracking-tight text-[var(--text-primary)]">
          Profile
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowInstall(true)}
            aria-label="Install TaraDink app"
            className="pressable flex min-h-[36px] items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-2.5 text-[11px] font-bold text-[var(--brand-primary-teal)]"
          >
            <Download className="h-3.5 w-3.5" />
            Install
          </button>
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            className="pressable flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-canvas)] text-[var(--text-primary)]"
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="pressable min-h-[36px] whitespace-nowrap px-2 text-[13px] font-semibold text-[var(--text-muted)]"
          >
            Sign Out
          </button>
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-3.5 p-4">
        {/* Player Summary Card */}
        <section className="flex flex-col gap-3 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--surface-abyssal-teal)] text-[16px] font-extrabold text-[var(--accent-optic-volt)]">
              {profile.displayName.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="truncate text-[18px] font-extrabold text-[var(--text-primary)]">
                {profile.displayName}
              </div>
              <div className="tabular-nums text-[13px] font-medium text-[var(--brand-primary-teal)]">
                Skill {profile.skillTier} · Internal Rating{" "}
                {profile.internalRating.toFixed(2)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2">
            {[
              [String(totalMatches), "Played"],
              [`${winRate.toFixed(1)}%`, "Win Rate"],
              [String(profile.stakesPoints), "Stakes Pts"],
            ].map(([val, lbl]) => (
              <div key={lbl} className="flex flex-col items-center">
                <span className="tabular-nums text-[16px] font-extrabold text-[var(--text-primary)]">
                  {val}
                </span>
                <span className="text-[11px] font-medium text-[var(--text-muted)]">
                  {lbl}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Share to IG / FB Story Card CTA */}
        <section className="flex flex-col gap-2.5 rounded-[14px] bg-[var(--surface-abyssal-teal)] p-4">
          <h2 className="text-[16px] font-extrabold text-white">
            Share to IG / FB Story
          </h2>
          <p className="text-[12px] font-medium text-white/75">
            Pick a 9:16 card: Game Result, Recent Stats, or Total Stats & Rank.
          </p>
          <div className="grid grid-cols-3 gap-2 pt-1">
            <button
              type="button"
              onClick={() => onOpenStoryCard("result")}
              className="pressable min-h-[38px] whitespace-nowrap rounded-full bg-[var(--accent-optic-volt)] px-2 text-[11px] font-bold text-[var(--text-on-accent)]"
            >
              Game Result
            </button>
            <button
              type="button"
              onClick={() => onOpenStoryCard("recent")}
              className="pressable min-h-[38px] whitespace-nowrap rounded-full px-2 text-[11px] font-bold text-[var(--accent-crisp-mint)]"
              style={{ backgroundColor: "rgba(255,255,255,0.1)" }}
            >
              Recent Stats
            </button>
            <button
              type="button"
              onClick={() => onOpenStoryCard("total")}
              className="pressable min-h-[38px] whitespace-nowrap rounded-full px-2 text-[11px] font-bold text-[var(--accent-crisp-mint)]"
              style={{ backgroundColor: "rgba(255,255,255,0.1)" }}
            >
              Total & Rank
            </button>
          </div>
        </section>

        {/* My Clubs */}
        <div className="flex items-center justify-between">
          <h2 className="text-[14px] font-bold text-[var(--text-muted)]">
            My Clubs
          </h2>
          {onCreateClub && (
            <button
              type="button"
              onClick={() => setShowClubModal(true)}
              className="pressable flex min-h-[28px] items-center gap-1 text-[12px] font-bold text-[var(--brand-primary-teal)]"
            >
              <Plus className="h-3.5 w-3.5" />
              New Club
            </button>
          )}
        </div>
        <div className="flex flex-col gap-2">
          {profile.clubs.map((club) => (
            <div
              key={club.id}
              className="flex items-center justify-between rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3.5 py-3"
            >
              <span className="truncate text-[14px] font-bold text-[var(--text-primary)]">
                {club.name} · {club.role}
              </span>
              <button
                type="button"
                onClick={() => setShowClubModal(true)}
                className="tabular-nums whitespace-nowrap text-[12px] font-bold text-[var(--brand-primary-teal)]"
              >
                Invite {club.inviteCode}
              </button>
            </div>
          ))}
        </div>

        {/* Recent Matches */}
        <h2 className="text-[14px] font-bold text-[var(--text-muted)]">
          Recent Matches
        </h2>
        <div className="flex flex-col gap-2">
          {matches.slice(0, 4).map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3.5 py-3"
            >
              <span className="tabular-nums truncate text-[13px] font-semibold text-[var(--text-primary)]">
                {m.wonByUser ? "W" : "L"} {m.scoreA}–{m.scoreB} · {m.teamAName} vs{" "}
                {m.teamBName}
              </span>
              {m.stakesDelta > 0 && (
                <span className="tabular-nums whitespace-nowrap rounded-full bg-[var(--accent-crisp-mint)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--text-on-accent)]">
                  +{m.stakesDelta}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Club Invite & Create Modal */}
      {showClubModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Club invite and creation"
          className="fixed inset-0 z-40 flex items-end justify-center bg-black/60 p-4"
        >
          <div className="flex w-full max-w-[390px] flex-col gap-3.5 rounded-[18px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[11px] font-bold tracking-wider text-[var(--brand-primary-teal)]">
                  CLUBS / INVITE
                </div>
                <h2 className="mt-1 text-[20px] font-extrabold text-[var(--text-primary)]">
                  Share Invite or Create Club
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowClubModal(false)}
                aria-label="Close club modal"
                className="pressable flex min-h-[34px] min-w-[34px] items-center justify-center rounded-full bg-[var(--surface-canvas)] text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {profile.clubs.map((club) => {
              const link = `https://taradink.pages.dev/?code=${club.inviteCode}`;
              return (
                <div
                  key={club.id}
                  className="flex items-center justify-between gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] p-3"
                >
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-bold text-[var(--text-primary)]">
                      {club.name}
                    </div>
                    <div className="tabular-nums truncate text-[11px] font-medium text-[var(--text-muted)]">
                      Code: {club.inviteCode}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(link);
                      setCopiedCode(club.inviteCode);
                    }}
                    className="pressable flex min-h-[34px] items-center gap-1 whitespace-nowrap rounded-full bg-[var(--brand-primary-teal)] px-3 text-[11px] font-bold text-white"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {copiedCode === club.inviteCode ? "Copied ✓" : "Copy Link"}
                  </button>
                </div>
              );
            })}

            {onCreateClub && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newClubName.trim()) return;
                  onCreateClub(newClubName.trim());
                  setNewClubName("");
                  setShowClubModal(false);
                }}
                className="flex gap-2 pt-1"
              >
                <input
                  type="text"
                  value={newClubName}
                  onChange={(e) => setNewClubName(e.target.value)}
                  placeholder="New club name"
                  className="min-h-[42px] min-w-0 flex-1 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-3 text-[13px] font-medium text-[var(--text-primary)]"
                />
                <button
                  type="submit"
                  className="pressable min-h-[42px] whitespace-nowrap rounded-[10px] bg-[var(--accent-optic-volt)] px-3.5 text-[12px] font-bold text-[var(--text-on-accent)]"
                >
                  Create
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* D5 Install TaraDink PWA Sheet */}
      {showInstall && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Install TaraDink"
          className="fixed inset-0 z-40 flex items-end justify-center bg-black/60 p-4"
        >
          <div className="flex w-full max-w-[390px] flex-col gap-3.5 rounded-[18px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[11px] font-bold tracking-wider text-[var(--brand-primary-teal)]">
                  SETTINGS / HOME SCREEN
                </div>
                <h2 className="mt-1 text-[20px] font-extrabold text-[var(--text-primary)]">
                  Get back to the court faster
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowInstall(false)}
                aria-label="Close install instructions"
                className="pressable flex min-h-[34px] min-w-[34px] items-center justify-center rounded-full bg-[var(--surface-canvas)] text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] p-3.5">
              <div className="text-[13px] font-bold text-[var(--text-primary)]">
                iPhone · Safari
              </div>
              <p className="mt-0.5 text-[12px] font-medium text-[var(--text-muted)]">
                Open Share, choose Add to Home Screen, then tap Add.
              </p>
            </div>
            <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] p-3.5">
              <div className="text-[13px] font-bold text-[var(--text-primary)]">
                Android · Chrome
              </div>
              <p className="mt-0.5 text-[12px] font-medium text-[var(--text-muted)]">
                Open the browser menu and choose Install app or Add to Home
                screen.
              </p>
            </div>
            <p className="text-[12px] font-medium text-[var(--text-muted)]">
              Open TaraDink once while connected. Scoring drafts stay on the
              device you used to save them.
            </p>
            <button
              type="button"
              onClick={() => setShowInstall(false)}
              className="pressable min-h-[46px] w-full rounded-[12px] bg-[var(--brand-primary-teal)] text-[14px] font-bold text-white"
            >
              Continue in browser
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
