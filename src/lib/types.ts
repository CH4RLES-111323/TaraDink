export type SkillTier = "2.5" | "3.0" | "3.5" | "4.0+";

export type AppTab = "play" | "score" | "stats" | "profile";

export type AppStage = "entry" | "join-code" | "guest-setup" | "onboarding" | "app";

export type PlayScope = "BGC Club" | "Ad-Hoc Court";

export type StoryTemplate = "result" | "recent" | "total";

export interface PlayerProfile {
  id: string;
  displayName: string;
  skillTier: SkillTier;
  internalRating: number;
  stakesPoints: number;
  isGuest: boolean;
  clubs: { id: string; name: string; role: "Admin" | "Member" | "Guest"; inviteCode: string }[];
}

export interface CourtPlayer {
  id: string;
  name: string;
  skillTier: SkillTier;
  readySince: string;
  isGuest?: boolean;
  selected?: boolean;
}

export interface BetStake {
  label: string;
  bonusPoints: number;
  confirmedA: boolean;
  confirmedB: boolean;
}

export interface LiveMatchState {
  id: string;
  courtName: string;
  mode: "1v1" | "2v2";
  targetScore: 11 | 15 | 21;
  teamAName: string;
  teamBName: string;
  scoreA: number;
  scoreB: number;
  servingTeam: "A" | "B";
  serverNumber: 1 | 2;
  scorerName: string;
  scorerLockedToYou: boolean;
  viewerOnly?: boolean;
  isGuestMatch?: boolean;
  offlineQueued?: boolean;
  bet: BetStake | null;
  status: "live" | "draft" | "completed";
  updatedAt: string;
}

export interface CompletedMatch {
  id: string;
  dateLabel: string;
  courtName: string;
  mode: "1v1" | "2v2";
  teamAName: string;
  teamBName: string;
  scoreA: number;
  scoreB: number;
  wonByUser: boolean;
  betLabel?: string;
  stakesDelta: number;
  offlineQueued?: boolean;
  isGuestMatch?: boolean;
}

export type IouStatus = "pending" | "settled" | "disputed";

export interface BetIOU {
  id: string;
  counterparty: string;
  direction: "owed_to_you" | "you_owe";
  stakeLabel: string;
  dateLabel: string;
  status: IouStatus;
  disputeNote?: string;
}

export interface LeaderboardEntry {
  rank: string;
  name: string;
  record: string;
  pts: number;
  rating: string;
  isMe: boolean;
}

export interface ClubSession {
  id: string;
  title: string;
  courtName: string;
  timeLabel: string;
  goingCount: number;
  maxPlayers: number;
  isGoing: boolean;
}
