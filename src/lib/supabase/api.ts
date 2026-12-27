import { createSupabaseBrowserClient } from "./client";
import type {
  BetIOU,
  ClubSession,
  CompletedMatch,
  CourtPlayer,
  IouStatus,
  LeaderboardEntry,
  LiveMatchState,
  PlayerProfile,
  SkillTier,
} from "@/lib/types";

export async function getAuthUserId(): Promise<string | null> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

export async function upsertProfileToDb(
  userId: string,
  displayName: string,
  skillTier: SkillTier
): Promise<PlayerProfile | null> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("profiles")
    .upsert(
      {
        id: userId,
        display_name: displayName,
        skill_tier: skillTier,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    )
    .select("id, display_name, skill_tier, internal_rating, stakes_points")
    .single();

  if (error || !data) return null;

  const { data: memberships } = await supabase
    .from("club_members")
    .select("role, clubs(id, name, invite_code)")
    .eq("user_id", userId);

  const clubs = (memberships ?? [])
    .map((m) => {
      const c = Array.isArray(m.clubs) ? m.clubs[0] : m.clubs;
      if (!c) return null;
      return {
        id: c.id as string,
        name: c.name as string,
        role: (m.role === "admin"
          ? "Admin"
          : m.role === "guest"
            ? "Guest"
            : "Member") as "Admin" | "Member" | "Guest",
        inviteCode: c.invite_code as string,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  return {
    id: data.id,
    displayName: data.display_name,
    skillTier: data.skill_tier as SkillTier,
    internalRating: Number(data.internal_rating ?? 3.5),
    stakesPoints: Number(data.stakes_points ?? 0),
    isGuest: false,
    clubs,
  };
}

export async function fetchProfileFromDb(
  userId: string
): Promise<PlayerProfile | null> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("id, display_name, skill_tier, internal_rating, stakes_points")
    .eq("id", userId)
    .maybeSingle();

  if (error || !data) return null;
  return upsertProfileToDb(
    data.id,
    data.display_name,
    data.skill_tier as SkillTier
  );
}

export async function fetchActiveCheckInsFromDb(): Promise<CourtPlayer[]> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("check_ins")
    .select("id, user_id, skill_tier, created_at, profiles(display_name)")
    .eq("status", "looking")
    .gt("expires_at", new Date().toISOString())
    .order("created_at", { ascending: false })
    .limit(20);

  if (error || !data) return [];

  return data.map((row) => {
    const prof = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
    return {
      id: row.user_id,
      name: (prof?.display_name as string) ?? "Player",
      skillTier: row.skill_tier as SkillTier,
      readySince: "Checked in",
    };
  });
}

export async function upsertCheckInToDb(
  userId: string,
  courtName: string,
  skillTier: SkillTier
): Promise<void> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return;

  await supabase.from("check_ins").insert({
    user_id: userId,
    court_name: courtName,
    skill_tier: skillTier,
    status: "looking",
  });
}

export async function lookupJoinCodeInDb(code: string): Promise<
  | { kind: "match"; match: LiveMatchState }
  | { kind: "club"; clubId: string; clubName: string; inviteCode: string }
  | null
> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return null;

  const clean = code.trim().toUpperCase();

  const { data: matchRow } = await supabase
    .from("matches")
    .select("*")
    .eq("match_code", clean)
    .eq("status", "live")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (matchRow) {
    const state = (matchRow.live_state_json ?? {}) as Partial<LiveMatchState>;
    return {
      kind: "match",
      match: {
        id: matchRow.id,
        courtName: matchRow.court_name,
        mode: matchRow.mode as "1v1" | "2v2",
        targetScore: (matchRow.target_score as 11 | 15 | 21) ?? 11,
        teamAName: state.teamAName ?? "Team A",
        teamBName: state.teamBName ?? "Team B",
        scoreA: matchRow.team_a_score,
        scoreB: matchRow.team_b_score,
        servingTeam: state.servingTeam ?? "A",
        serverNumber: state.serverNumber ?? 2,
        scorerName: state.scorerName ?? "Host",
        scorerLockedToYou: false,
        viewerOnly: true,
        bet: state.bet ?? null,
        status: "live",
        updatedAt: matchRow.updated_at,
      },
    };
  }

  const { data: clubRow } = await supabase
    .from("clubs")
    .select("id, name, invite_code")
    .eq("invite_code", clean)
    .maybeSingle();

  if (clubRow) {
    return {
      kind: "club",
      clubId: clubRow.id,
      clubName: clubRow.name,
      inviteCode: clubRow.invite_code,
    };
  }

  return null;
}

export interface MatchPlayerInput {
  userId?: string;
  guestName?: string;
  team: "A" | "B";
}

export async function createMatchInDb(
  userId: string,
  match: LiveMatchState,
  players?: MatchPlayerInput[]
): Promise<string | null> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return null;

  const matchCode = String(Math.floor(1000 + Math.random() * 9000));
  const { data, error } = await supabase
    .from("matches")
    .insert({
      court_name: match.courtName,
      match_code: matchCode,
      mode: match.mode,
      scoring_type: "live",
      target_score: match.targetScore,
      status: match.status,
      scorer_user_id: userId,
      team_a_score: match.scoreA,
      team_b_score: match.scoreB,
      live_state_json: {
        teamAName: match.teamAName,
        teamBName: match.teamBName,
        servingTeam: match.servingTeam,
        serverNumber: match.serverNumber,
        scorerName: match.scorerName,
        bet: match.bet,
      },
    })
    .select("id")
    .single();

  if (error || !data) return null;

  const playerRows =
    players && players.length > 0
      ? players.map((p) => {
          const isUuid = Boolean(p.userId && /^[0-9a-f-]{36}$/i.test(p.userId));
          return {
            match_id: data.id,
            user_id: isUuid ? (p.userId ?? null) : null,
            guest_name: isUuid ? null : (p.guestName ?? "Player"),
            team: p.team,
          };
        })
      : [{ match_id: data.id, user_id: userId, guest_name: null, team: "A" as const }];

  await supabase.from("match_players").insert(playerRows);

  if (match.bet) {
    await supabase.from("bet_ledgers").insert({
      match_id: data.id,
      stake_label: match.bet.label,
      bonus_points: match.bet.bonusPoints,
      confirmed_by_a: match.bet.confirmedA,
      confirmed_by_b: match.bet.confirmedB,
      status: "pending",
      settled: false,
    });
  }

  return data.id;
}

export async function completeMatchInDb(match: LiveMatchState): Promise<boolean> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return false;

  if (!/^[0-9a-f-]{36}$/i.test(match.id)) {
    await syncMatchToDb(match);
    return false;
  }

  const { error } = await supabase.rpc("complete_match_and_award_points", {
    p_match_id: match.id,
    p_score_a: match.scoreA,
    p_score_b: match.scoreB,
    p_bonus_points: match.bet ? match.bet.bonusPoints : 0,
  });

  if (error) {
    await syncMatchToDb(match);
    return false;
  }

  return true;
}

export async function flushOfflineMatchesToDb(
  userId: string,
  matches: CompletedMatch[]
): Promise<CompletedMatch[]> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return matches;

  const updated: CompletedMatch[] = [];
  for (const m of matches) {
    if (!m.offlineQueued) {
      updated.push(m);
      continue;
    }

    const liveEquivalent: LiveMatchState = {
      id: m.id,
      courtName: m.courtName,
      mode: m.mode,
      targetScore: 11,
      teamAName: m.teamAName,
      teamBName: m.teamBName,
      scoreA: m.scoreA,
      scoreB: m.scoreB,
      servingTeam: "A",
      serverNumber: 2,
      scorerName: "You",
      scorerLockedToYou: true,
      isGuestMatch: m.isGuestMatch,
      bet: m.betLabel
        ? {
            label: m.betLabel,
            bonusPoints: m.stakesDelta,
            confirmedA: true,
            confirmedB: true,
          }
        : null,
      status: "completed",
      updatedAt: new Date().toISOString(),
    };

    if (/^[0-9a-f-]{36}$/i.test(m.id)) {
      const ok = await completeMatchInDb(liveEquivalent);
      updated.push(ok ? { ...m, offlineQueued: false } : m);
      continue;
    }

    const dbId = await createMatchInDb(userId, liveEquivalent);
    if (!dbId) {
      updated.push(m);
      continue;
    }

    const ok = await completeMatchInDb({ ...liveEquivalent, id: dbId });
    updated.push({
      ...m,
      id: dbId,
      offlineQueued: !ok,
    });
  }

  return updated;
}

export async function syncMatchToDb(match: LiveMatchState): Promise<void> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return;
  // Skip local-only placeholder IDs that aren't UUIDs
  if (!/^[0-9a-f-]{36}$/i.test(match.id)) return;

  await supabase
    .from("matches")
    .update({
      team_a_score: match.scoreA,
      team_b_score: match.scoreB,
      status: match.status,
      live_state_json: {
        teamAName: match.teamAName,
        teamBName: match.teamBName,
        servingTeam: match.servingTeam,
        serverNumber: match.serverNumber,
        scorerName: match.scorerName,
        bet: match.bet,
      },
      updated_at: new Date().toISOString(),
    })
    .eq("id", match.id);
}

export async function updateBetLedgerInDb(
  ledgerId: string,
  status: IouStatus,
  disputeNote?: string
): Promise<void> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return;
  if (!/^[0-9a-f-]{36}$/i.test(ledgerId)) return;

  await supabase
    .from("bet_ledgers")
    .update({
      status,
      settled: status === "settled",
      dispute_note: disputeNote ?? null,
    })
    .eq("id", ledgerId);
}

export async function fetchRecentMatchesFromDb(): Promise<CompletedMatch[]> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("matches")
    .select("*")
    .eq("status", "completed")
    .order("updated_at", { ascending: false })
    .limit(10);

  if (error || !data) return [];

  return data.map((row) => {
    const state = (row.live_state_json ?? {}) as Partial<LiveMatchState>;
    return {
      id: row.id,
      dateLabel: new Date(row.updated_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      courtName: row.court_name,
      mode: row.mode as "1v1" | "2v2",
      teamAName: state.teamAName ?? "Team A",
      teamBName: state.teamBName ?? "Team B",
      scoreA: row.team_a_score,
      scoreB: row.team_b_score,
      wonByUser: row.team_a_score > row.team_b_score,
      betLabel: state.bet?.label,
      stakesDelta: state.bet?.bonusPoints ?? 0,
    };
  });
}

export async function fetchBetLedgersFromDb(): Promise<BetIOU[]> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("bet_ledgers")
    .select("id, stake_label, status, dispute_note, created_at, matches(live_state_json)")
    .order("created_at", { ascending: false })
    .limit(15);

  if (error || !data) return [];

  return data.map((row) => {
    const m = Array.isArray(row.matches) ? row.matches[0] : row.matches;
    const state = (m?.live_state_json ?? {}) as Partial<LiveMatchState>;
    return {
      id: row.id,
      counterparty: state.teamBName ?? "Opponent",
      direction: "owed_to_you",
      stakeLabel: row.stake_label,
      dateLabel: new Date(row.created_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      status: (row.status as IouStatus) ?? "pending",
      disputeNote: row.dispute_note ?? undefined,
    };
  });
}

export async function fetchLeaderboardFromDb(
  currentUserId?: string | null
): Promise<LeaderboardEntry[]> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("profiles")
    .select("id, display_name, internal_rating, stakes_points")
    .order("stakes_points", { ascending: false })
    .limit(10);

  if (error || !data) return [];

  return data.map((row, idx) => ({
    rank: `#${idx + 1}`,
    name: row.id === currentUserId ? `You (${row.display_name})` : row.display_name,
    record: "Club member",
    pts: Number(row.stakes_points ?? 0),
    rating: Number(row.internal_rating ?? 3.5).toFixed(2),
    isMe: row.id === currentUserId,
  }));
}

export async function joinClubByCodeInDb(
  code: string,
  userId: string
): Promise<{ id: string; name: string; role: "Member"; inviteCode: string } | null> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return null;

  const clean = code.trim().toUpperCase();
  const { data: clubRow, error: clubError } = await supabase
    .from("clubs")
    .select("id, name, invite_code")
    .eq("invite_code", clean)
    .maybeSingle();

  if (clubError || !clubRow) return null;

  const { error: memberError } = await supabase.from("club_members").insert({
    club_id: clubRow.id,
    user_id: userId,
    role: "member",
  });

  // Ignore unique violation if the user is already a member of this club
  if (memberError && memberError.code !== "23505") return null;

  return {
    id: clubRow.id,
    name: clubRow.name,
    role: "Member",
    inviteCode: clubRow.invite_code,
  };
}

export async function createClubInDb(
  userId: string,
  name: string
): Promise<{ id: string; name: string; role: "Admin"; inviteCode: string } | null> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return null;

  const inviteCode = `${name.replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase() || "TDK"}-${Math.floor(1000 + Math.random() * 9000)}`;
  const { data, error } = await supabase
    .from("clubs")
    .insert({ name, invite_code: inviteCode, created_by: userId })
    .select("id, name, invite_code")
    .single();

  if (error || !data) return null;

  await supabase.from("club_members").insert({
    club_id: data.id,
    user_id: userId,
    role: "admin",
  });

  return {
    id: data.id,
    name: data.name,
    role: "Admin",
    inviteCode: data.invite_code,
  };
}

export async function fetchClubSessionsFromDb(
  userId?: string | null
): Promise<ClubSession[]> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("club_sessions")
    .select("id, title, court_name, starts_at, max_players, session_rsvps(user_id, status)")
    .order("starts_at", { ascending: true })
    .limit(5);

  if (error || !data) return [];

  return data.map((row) => {
    const rsvps = (row.session_rsvps ?? []) as { user_id: string; status: string }[];
    const going = rsvps.filter((r) => r.status === "going");
    return {
      id: row.id,
      title: row.title,
      courtName: row.court_name,
      timeLabel: new Date(row.starts_at).toLocaleString("en-US", {
        weekday: "short",
        hour: "numeric",
        minute: "2-digit",
      }),
      goingCount: going.length,
      maxPlayers: row.max_players,
      isGoing: Boolean(userId && going.some((r) => r.user_id === userId)),
    };
  });
}

export async function toggleSessionRsvpInDb(
  sessionId: string,
  userId: string,
  going: boolean
): Promise<void> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return;
  if (!/^[0-9a-f-]{36}$/i.test(sessionId)) return;

  if (going) {
    await supabase.from("session_rsvps").upsert({
      session_id: sessionId,
      user_id: userId,
      status: "going",
    });
  } else {
    await supabase
      .from("session_rsvps")
      .delete()
      .eq("session_id", sessionId)
      .eq("user_id", userId);
  }
}
