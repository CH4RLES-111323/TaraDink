import type { BetIOU, CompletedMatch, CourtPlayer, LiveMatchState, PlayerProfile } from "./types";

const KEYS = {
  profile: "taradink.profile.v1",
  liveMatch: "taradink.liveMatch.v1",
  draftMatch: "taradink.draftMatch.v1",
  matches: "taradink.matches.v1",
  ious: "taradink.ious.v1",
  theme: "taradink.theme.v1",
  activeTab: "taradink.activeTab.v1",
} as const;

export const DEFAULT_PROFILE: PlayerProfile = {
  id: "user-alex",
  displayName: "Alex D.",
  skillTier: "3.5",
  internalRating: 3.62,
  stakesPoints: 385,
  isGuest: false,
  clubs: [
    { id: "club-bgc", name: "BGC Pickle Club", role: "Member", inviteCode: "BGC-4829" },
  ],
};

export const INITIAL_COURT_PLAYERS: CourtPlayer[] = [
  { id: "p1", name: "Marco R.", skillTier: "3.5", readySince: "10m", selected: true },
  { id: "p2", name: "Bea T.", skillTier: "3.5", readySince: "4m" },
  { id: "p3", name: "Ken S.", skillTier: "4.0+", readySince: "2m" },
  { id: "p4", name: "Jules M. (Guest)", skillTier: "3.0", readySince: "Walk-in", isGuest: true },
];

export const INITIAL_LIVE_MATCH: LiveMatchState = {
  id: "match-live-1",
  courtName: "Court 2",
  mode: "2v2",
  targetScore: 11,
  teamAName: "You & Marco",
  teamBName: "Ken & Bea",
  scoreA: 9,
  scoreB: 7,
  servingTeam: "A",
  serverNumber: 2,
  scorerName: "You",
  scorerLockedToYou: true,
  bet: {
    label: "Losers buy Pocari",
    bonusPoints: 25,
    confirmedA: true,
    confirmedB: true,
  },
  status: "live",
  updatedAt: new Date().toISOString(),
};

export const INITIAL_COMPLETED_MATCHES: CompletedMatch[] = [
  {
    id: "m-1",
    dateLabel: "Dec 25",
    courtName: "Track 30th",
    mode: "2v2",
    teamAName: "Alex & Marco",
    teamBName: "Ken & Bea",
    scoreA: 11,
    scoreB: 8,
    wonByUser: true,
    betLabel: "Pocari",
    stakesDelta: 25,
  },
  {
    id: "m-2",
    dateLabel: "Dec 24",
    courtName: "Track 30th",
    mode: "2v2",
    teamAName: "Alex & Bea",
    teamBName: "Jules & Sam",
    scoreA: 11,
    scoreB: 6,
    wonByUser: true,
    betLabel: "Gatorade",
    stakesDelta: 17,
  },
  {
    id: "m-3",
    dateLabel: "Dec 22",
    courtName: "BGC Courts",
    mode: "2v2",
    teamAName: "Alex & Sam",
    teamBName: "Marco & Tia",
    scoreA: 15,
    scoreB: 13,
    wonByUser: true,
    stakesDelta: 0,
  },
];

export const INITIAL_IOUS: BetIOU[] = [
  {
    id: "iou-1",
    counterparty: "Ken S.",
    direction: "owed_to_you",
    stakeLabel: "Pocari / ₱100",
    dateLabel: "Dec 25",
    status: "pending",
  },
  {
    id: "iou-2",
    counterparty: "Bea T.",
    direction: "you_owe",
    stakeLabel: "Iced Coffee",
    dateLabel: "Dec 22",
    status: "pending",
  },
  {
    id: "iou-3",
    counterparty: "Jules M.",
    direction: "owed_to_you",
    stakeLabel: "Court drinks",
    dateLabel: "Dec 20",
    status: "settled",
  },
];

export function readStorage<T>(key: keyof typeof KEYS, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(KEYS[key]);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: keyof typeof KEYS, value: T | null): void {
  if (typeof window === "undefined") return;
  try {
    if (value === null) {
      window.localStorage.removeItem(KEYS[key]);
    } else {
      window.localStorage.setItem(KEYS[key], JSON.stringify(value));
    }
  } catch {
    // Ignore storage quota errors in restricted browsers
  }
}
