import type { CompletedMatch, LiveMatchState } from "./types";

export function formatScoreTwo(n: number): string {
  return String(Math.max(0, n)).padStart(2, "0");
}

/**
 * Formats pickleball score callout as `servingScore-receivingScore-serverNumber`.
 */
export function formatCallout(match: LiveMatchState): string {
  return match.servingTeam === "A"
    ? `${formatScoreTwo(match.scoreA)}–${formatScoreTwo(match.scoreB)}–${match.serverNumber}`
    : `${formatScoreTwo(match.scoreB)}–${formatScoreTwo(match.scoreA)}–${match.serverNumber}`;
}

/**
 * Applies a rally win under standard pickleball side-out rules.
 */
export function applyRallyPoint(
  match: LiveMatchState,
  winningTeam: "A" | "B"
): LiveMatchState {
  if (match.servingTeam === winningTeam) {
    return winningTeam === "A"
      ? { ...match, scoreA: match.scoreA + 1 }
      : { ...match, scoreB: match.scoreB + 1 };
  }

  if (match.mode === "2v2" && match.serverNumber === 1) {
    return { ...match, serverNumber: 2 };
  }

  return {
    ...match,
    servingTeam: winningTeam,
    serverNumber: 1,
  };
}

/**
 * Advances server #1 -> #2 in doubles, or switches serve to the other team.
 */
export function applySideOut(match: LiveMatchState): LiveMatchState {
  if (match.mode === "2v2" && match.serverNumber === 1) {
    return { ...match, serverNumber: 2 };
  }
  return {
    ...match,
    servingTeam: match.servingTeam === "A" ? "B" : "A",
    serverNumber: 1,
  };
}

/**
 * Returns true when either team reaches targetScore and leads by at least 2.
 */
export function isMatchFinished(match: Pick<LiveMatchState, "scoreA" | "scoreB" | "targetScore">): boolean {
  return (
    (match.scoreA >= match.targetScore || match.scoreB >= match.targetScore) &&
    Math.abs(match.scoreA - match.scoreB) >= 2
  );
}

export interface PartnerSynergy {
  partnerName: string;
  wins: number;
  played: number;
  winRatePct: number;
}

/**
 * Computes best doubles partner synergy from completed matches.
 */
export function computeBestPartnerSynergy(
  matches: CompletedMatch[]
): PartnerSynergy | null {
  const stats = new Map<string, { wins: number; played: number }>();

  for (const m of matches) {
    if (m.mode !== "2v2") continue;
    const parts = m.teamAName.split("&").map((s) => s.trim());
    if (parts.length < 2) continue;
    const partner = parts[1];
    if (!partner) continue;

    const curr = stats.get(partner) ?? { wins: 0, played: 0 };
    curr.played += 1;
    if (m.wonByUser) curr.wins += 1;
    stats.set(partner, curr);
  }

  let best: PartnerSynergy | null = null;
  for (const [partnerName, rec] of stats.entries()) {
    const winRatePct = Math.round((rec.wins / rec.played) * 100);
    if (
      !best ||
      rec.wins > best.wins ||
      (rec.wins === best.wins && winRatePct > best.winRatePct)
    ) {
      best = { partnerName, wins: rec.wins, played: rec.played, winRatePct };
    }
  }
  return best;
}
