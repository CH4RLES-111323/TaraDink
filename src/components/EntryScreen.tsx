"use client";

import { useState } from "react";

interface EntryScreenProps {
  onGoogleSignIn: () => void;
  onMagicLink: (email: string) => void;
  onGuestQuickScore: () => void;
  onJoinWithCode: () => void;
}

export function EntryScreen({
  onGoogleSignIn,
  onMagicLink,
  onGuestQuickScore,
  onJoinWithCode,
}: EntryScreenProps) {
  const [email, setEmail] = useState("");
  const [linkSent, setLinkSent] = useState(false);

  const handleSendLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLinkSent(true);
    setTimeout(() => onMagicLink(email.trim()), 450);
  };

  return (
    <main className="flex min-h-[100svh] flex-col bg-[var(--surface-abyssal-teal)]">
      {/* Dark Coastal Hero with uploaded assets */}
      <section className="relative flex flex-1 flex-col justify-between overflow-hidden px-6 pt-14 pb-8">
        <img
          src="/assets/bgtd.jpeg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-90"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(4,47,46,0.45) 0%, rgba(4,47,46,0.62) 60%, rgba(4,47,46,0.88) 100%)",
          }}
        />

        <div className="relative z-10 flex items-center gap-2.5">
          <img
            src="/assets/td.jpeg"
            alt="TaraDink logo"
            className="h-8 w-[38px] rounded-[6px] object-cover"
          />
          <span className="text-[24px] font-extrabold tracking-tight text-white">
            TaraDink
          </span>
        </div>

        <div className="relative z-10 my-auto py-6">
          <h1 className="text-[38px] font-extrabold leading-[1.08] tracking-[-0.02em] text-white">
            Check in.
            <br />
            Pair up.
            <br />
            Score live.
          </h1>
          <p className="mt-3 max-w-[32ch] text-[14px] font-medium leading-[1.45] text-white/90">
            Court-side open play, 0-0-2 live scoring, and friendly bet
            ledgers—with a club or straight with friends.
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap gap-2">
          {["1v1 & 2v2", "Bet Ledger", "Story Cards"].map((label) => (
            <span
              key={label}
              className="rounded-full px-3 py-1.5 text-[11px] font-bold text-[var(--accent-crisp-mint)]"
              style={{ backgroundColor: "rgba(4, 47, 46, 0.72)" }}
            >
              {label}
            </span>
          ))}
        </div>
      </section>

      {/* Sign-In Action Sheet */}
      <section className="flex flex-col gap-3 bg-[var(--surface-card)] px-5 pt-6 pb-[max(2rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          onClick={onGoogleSignIn}
          className="pressable min-h-[48px] w-full whitespace-nowrap rounded-[12px] bg-[var(--brand-primary-teal)] px-4 py-3 text-[15px] font-bold text-white"
        >
          Continue with Google
        </button>

        <form
          onSubmit={handleSendLink}
          className="flex min-h-[48px] items-center gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] p-1 pl-3.5"
        >
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@email.com"
            aria-label="Email address for magic link"
            className="min-w-0 flex-1 bg-transparent text-[14px] font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <button
            type="submit"
            className="pressable min-h-[38px] whitespace-nowrap rounded-[9px] bg-[var(--surface-abyssal-teal)] px-3.5 py-2 text-[12px] font-bold text-white"
          >
            {linkSent ? "Sent ✓" : "Send Link"}
          </button>
        </form>

        <button
          type="button"
          onClick={onGuestQuickScore}
          className="pressable min-h-[48px] w-full whitespace-nowrap rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-3 text-[14px] font-bold text-[var(--text-primary)]"
        >
          Quick Score as Guest
        </button>

        <button
          type="button"
          onClick={onJoinWithCode}
          className="pressable min-h-[40px] w-full whitespace-nowrap text-center text-[12px] font-bold text-[var(--brand-primary-teal)]"
        >
          Enter a match or invite code →
        </button>
      </section>
    </main>
  );
}
