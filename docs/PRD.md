# TaraDink — Product Requirements & Implementation Plan (v1)

## 1. Product Overview
**TaraDink** is a mobile-first Progressive Web App (PWA) for social pickleball open play, fast court-side live scoring, friendly bet-game tracking, and Strava-style social story sharing. It works seamlessly both for **organized local clubs** and **clubless / ad-hoc play** with friends or random court players.

### Core Principles
- **Straight into Play:** Zero heavy setup before hitting the court. Check in, pair up (1v1 or 2v2), and start scoring in seconds.
- **Court-Side Resilient:** Large tap targets, `localStorage` score persistence, and interrupted-game draft recovery for spotty court Wi-Fi.
- **Zero Real-Money Handling:** Bet Games are a friendly stakes ledger (no escrow, payments, or in-app money transfers).

---

## 2. User Modes & Roles

### Clubless / Ad-Hoc Play
- Any player can check in at a **Court / Park** ("Looking for a Game") with their skill tier, or share a **4-digit Match Code / QR** with friends standing next to them to pair into a 1v1 or 2v2 match immediately.

### Club Play (Invite-Only / Unlisted)
Clubs are unlisted by default and joined via shareable invite link or court-side QR code.
- **Organizer / Admin:** Create sessions (optional RSVP), manage guest walk-ins, take over locked live scorekeepers, edit/void submitted club scores.
- **Member:** RSVP to sessions, check in, pair up, initiate/score matches, propose & confirm Bet Games.
- **Guest:** Walk-in player added by name without requiring an account; stats and match history are still tracked.

---

## 3. Navigation & Information Architecture (4-Tab Mobile PWA)

| Tab | Purpose | Key Screens / Views |
| :--- | :--- | :--- |
| **Play** | Find games & pair up | Court/Park Check-In ("Looking for Game", skill filter), Match Code/QR Join, 1v1/2v2 Quick Pair Builder, Club Session RSVP |
| **Score** | Score & log matches | Active Draft Recovery Banner, Live Court-Side Scorekeeper (`0-0-2` server tracking, undo, single-account lock), Quick Final-Score Entry (`11/15/21`, win-by-2) |
| **Stats** | Rankings & stakes | Skill Rating vs. Stakes/Club Leaderboard, Bet Game IOU Ledger (settled/unsettled), Recent Form & Partner Synergy |
| **Profile** | Identity & sharing | Display Name, Skill Tier (`2.5`–`4.5+`), Match History, Club Memberships, Story Share Card Generator, Auth/Settings |

---

## 4. Core Feature Specifications

### 4.1 Live Court-Side Scorekeeper & Draft Recovery
- **Single-Account Control:** The account that initiates the live match (either a player or a sideline friend) holds the active scorekeeper lock; other participants can view live score updates in real time.
- **Pickleball Rules Support:** Singles (`1v1`) and Doubles (`2v2`) with `0-0-2` server #1 / #2 and side-out tracking, configurable target (`11`, `15`, `21`, win-by-2), and one-tap Undo.
- **Local Persistence & Draft Recovery:** Every point is saved to `localStorage` and synced to Supabase when online. If a game is interrupted (battery died, rain, court time ended), the PWA saves it as a **Draft** and prompts the user on next open to **Resume**, **Finish with Final Score**, or **Discard**.
- **Club Override:** Club Organizers/Admins can unlock/take over an active club scorekeeper or edit/void submitted scores.

### 4.2 Bet Game (Friendly Stakes Ledger)
- **Mutual Confirmation:** Before or at match start, at least one player from each side must confirm the stated stake (e.g., virtual points or off-app friendly stake like "loser buys coffee" / "₱100 settled off-app").
- **Bonus Points & Separation:** Winning a confirmed Bet Game awards bonus points to the **Stakes / Club Leaderboard**, kept separate from the **Skill Rating** so skill-based matchmaking remains accurate.
- **IOU Ledger:** Tracks unsettled vs. settled friendly stakes between players with a simple mark-settled toggle.

### 4.3 Strava-Style IG/FB Story Share Cards
- **9:16 Vertical PNG Export:** Client-side card renderer generating high-res `1080x1920` story cards.
- **Three Card Modes:**
  1. **Game Result:** Final score, teams/players, win/bet-game badge, court, and date.
  2. **Recent Stats:** Recent form, streak, and session summary.
  3. **Total Stats & Rank:** Overall W/L record, win %, internal skill rating, and club/stakes rank.
- **Share Flow:** Native mobile Share Sheet (`navigator.share` with image file) + **Save Image** fallback for Instagram/Facebook Stories.

---

## 5. Tech Stack & Architecture
- **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS, PWA manifest + service worker for offline shell/scorekeeper resilience.
- **Backend:** Supabase (Postgres, Auth via Google OAuth & Email Magic Link/OTP, Realtime subscriptions for live score viewing & check-in board).
- **Hosting:** Cloudflare Pages connected to GitHub (`https://taradink.pages.dev`). Feature branches / PRs trigger automatic preview deployments; merging into `main` triggers production deployment (no `wrangler deploy`).

### Core Data Entities (Supabase Postgres)
- `profiles`: `id`, `display_name`, `avatar_url`, `skill_tier`, `internal_rating`, `stakes_points`
- `clubs` & `club_members`: `id`, `name`, `invite_code`, `role` (`admin` | `member` | `guest`)
- `check_ins`: `id`, `user_id`, `club_id` (nullable), `court_name`, `skill_tier`, `status` (`looking` | `in_match`), `expires_at`
- `matches`: `id`, `club_id` (nullable), `match_code`, `mode` (`1v1` | `2v2`), `scoring_type` (`live` | `quick`), `target_score`, `status` (`draft` | `live` | `completed` | `voided`), `scorer_user_id`, `team_a_score`, `team_b_score`, `live_state_json`
- `match_players`: `match_id`, `user_id` (nullable for guests), `guest_name`, `team` (`A` | `B`)
- `bet_ledgers`: `id`, `match_id`, `stake_label`, `bonus_points`, `confirmed_by_a`, `confirmed_by_b`, `settled`

---

## 6. Phased Implementation Roadmap
1. **Phase 1 — Design & Frontend Foundation (Current Next Step):**
   - Connect to Figma designs/tokens via Figma MCP.
   - Scaffold Next.js + TypeScript + Tailwind CSS (Cloudflare-ready) + 4-tab mobile shell (`Play`, `Score`, `Stats`, `Profile`).
2. **Phase 2 — Core Court-Side Experience (Local-First):**
   - Build Live Scorekeeper (`0-0-2`), Quick Final-Score Log, `localStorage` persistence, and Draft Recovery flow.
   - Build 9:16 Story Share Card generator (Game Result, Recent Stats, Total Stats & Rank).
3. **Phase 3 — Supabase Backend & Realtime:**
   - Auth (Google + Magic Link), Profiles, Court/Park Check-In board, Match Code/QR pairing, Club invites/roles, and Bet Game Ledger.
4. **Phase 4 — Polish & Cloudflare Pages Deployment:**
   - PWA icons/offline shell, end-to-end verification, and automatic deploy via Cloudflare Pages + GitHub (`main` → `https://taradink.pages.dev`) + Supabase Cloud.
