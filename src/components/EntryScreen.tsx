"use client";

import { useState } from "react";

interface EntryScreenProps {
  onGoogleSignIn: () => Promise<{ error?: string } | void>;
  onMagicLink: (email: string) => Promise<{ error?: string } | void>;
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
  const [authError, setAuthError] = useState<string | null>(null);

  const handleGoogleClick = async () => {
    setAuthError(null);
    const res = await onGoogleSignIn();
    if (res?.error) {
      setAuthError(res.error);
    }
  };

  const handleSendLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setAuthError(null);
    const res = await onMagicLink(email.trim());
    if (res?.error) {
      setLinkSent(false);
      setAuthError(res.error);
      return;
    }
    setLinkSent(true);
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

      {/* Sign-In Action Sheet matching updated Figma 00 Entry */}
      <section className="flex flex-col gap-2.5 bg-[var(--surface-card)] px-5 pt-5 pb-[max(1.75rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          onClick={onGuestQuickScore}
          className="pressable min-h-[50px] w-full whitespace-nowrap rounded-[14px] bg-[var(--accent-optic-volt)] px-4 py-3 text-[15px] font-extrabold text-[var(--text-on-accent)]"
        >
          Quick Score as Guest →
        </button>

        <button
          type="button"
          onClick={onJoinWithCode}
          className="pressable flex min-h-[54px] w-full flex-col items-center justify-center rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-2 text-center"
        >
          <span className="text-[14px] font-bold text-[var(--text-primary)]">
            Enter a Code →
          </span>
          <span className="text-[11px] font-medium text-[var(--text-muted)]">
            Join with a club invite or match code
          </span>
        </button>

        <button
          type="button"
          onClick={handleGoogleClick}
          className="pressable flex min-h-[48px] w-full items-center justify-center gap-2.5 whitespace-nowrap rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-3 text-[14px] font-bold text-[var(--text-primary)]"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.25 0-6-2.19-6.98-5.14H1.01v3.14C3.05 21.22 7.21 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.02 14.03A7.2 7.2 0 0 1 4.64 12c0-.7.13-1.39.38-2.03V6.83H1.01A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.01 5.17l4.01-3.14z"
            />
            <path
              fill="#EA4335"
              d="M12 4.83c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.78 1.01 6.83l4.01 3.14C6 7.02 8.75 4.83 12 4.83z"
            />
          </svg>
          Continue with Google
        </button>

        <form
          onSubmit={handleSendLink}
          className="flex min-h-[48px] items-center gap-2 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] p-1 pl-3.5"
        >
          <input
            type="email"
            value={email}
            required
            autoComplete="email"
            inputMode="email"
            onChange={(e) => {
              setEmail(e.target.value);
              if (linkSent) setLinkSent(false);
              if (authError) setAuthError(null);
            }}
            placeholder="you@email.com"
            aria-label="Email address for magic link"
            className="min-w-0 flex-1 bg-transparent text-[14px] font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <button
            type="submit"
            className="pressable min-h-[44px] whitespace-nowrap rounded-[10px] bg-[var(--surface-abyssal-teal)] px-3.5 py-2 text-[12px] font-bold text-[var(--text-inverse)]"
          >
            {linkSent ? "Sent ✓" : "Send Link"}
          </button>
        </form>
        {linkSent && !authError && (
          <p
            role="status"
            className="rounded-[10px] bg-[var(--accent-crisp-mint)]/25 px-3 py-2 text-[12px] font-bold text-[var(--brand-primary-teal)]"
          >
            Check your email for the sign-in link.
          </p>
        )}
        {authError && (
          <p
            role="alert"
            className="rounded-[10px] bg-[var(--status-soft-apricot)] px-3 py-2 text-[12px] font-bold text-[var(--status-deep-rust)]"
          >
            {authError}
          </p>
        )}
      </section>
    </main>
  );
}
