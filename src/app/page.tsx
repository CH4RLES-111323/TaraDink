"use client";

import { useEffect, useState } from "react";
import { BottomNav } from "@/components/BottomNav";
import { EntryScreen } from "@/components/EntryScreen";
import { GuestSetupScreen } from "@/components/GuestSetupScreen";
import { JoinCodeScreen } from "@/components/JoinCodeScreen";
import { OnboardingScreen } from "@/components/OnboardingScreen";
import { PlayScreen } from "@/components/PlayScreen";
import { ProfileScreen } from "@/components/ProfileScreen";
import { ScoreScreen } from "@/components/ScoreScreen";
import { StatsScreen } from "@/components/StatsScreen";
import { StoryCardModal } from "@/components/StoryCardModal";
import { computeBestPartnerSynergy } from "@/lib/scoring";
import {
  DEFAULT_PROFILE,
  INITIAL_COMPLETED_MATCHES,
  INITIAL_COURT_PLAYERS,
  INITIAL_IOUS,
  INITIAL_LIVE_MATCH,
  readStorage,
  writeStorage,
} from "@/lib/storage";
import {
  createClubInDb,
  createMatchInDb,
  fetchActiveCheckInsFromDb,
  fetchBetLedgersFromDb,
  fetchClubSessionsFromDb,
  fetchLeaderboardFromDb,
  fetchProfileFromDb,
  fetchRecentMatchesFromDb,
  getAuthUserId,
  syncMatchToDb,
  toggleSessionRsvpInDb,
  updateBetLedgerInDb,
  upsertCheckInToDb,
  upsertProfileToDb,
} from "@/lib/supabase/api";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type {
  AppStage,
  AppTab,
  BetIOU,
  ClubSession,
  CompletedMatch,
  CourtPlayer,
  LeaderboardEntry,
  LiveMatchState,
  PlayerProfile,
  PlayScope,
  SkillTier,
  StoryTemplate,
} from "@/lib/types";

export default function HomePage() {
  const [stage, setStage] = useState<AppStage>("entry");
  const [activeTab, setActiveTab] = useState<AppTab>("play");
  const [scope, setScope] = useState<PlayScope>("BGC Club");
  const [darkMode, setDarkMode] = useState(false);

  const [profile, setProfile] = useState<PlayerProfile>(DEFAULT_PROFILE);
  const [courtPlayers, setCourtPlayers] = useState<CourtPlayer[]>(
    INITIAL_COURT_PLAYERS
  );
  const [liveMatch, setLiveMatch] = useState<LiveMatchState>(INITIAL_LIVE_MATCH);
  const [draftMatch, setDraftMatch] = useState<LiveMatchState | null>(null);
  const [matches, setMatches] = useState<CompletedMatch[]>(
    INITIAL_COMPLETED_MATCHES
  );
  const [ious, setIous] = useState<BetIOU[]>(INITIAL_IOUS);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [sessions, setSessions] = useState<ClubSession[]>([
    {
      id: "session-tue",
      title: "Tuesday Open Play",
      courtName: "Track 30th Courts",
      timeLabel: "Tue · 6:00 PM",
      goingCount: 10,
      maxPlayers: 16,
      isGoing: true,
    },
  ]);
  const [storyModal, setStoryModal] = useState<StoryTemplate | null>(null);
  const [authUserId, setAuthUserId] = useState<string | null>(null);

  useEffect(() => {
    const savedTheme = readStorage<boolean>("theme", false);
    setDarkMode(savedTheme);
    document.documentElement.classList.toggle("dark", savedTheme);

    const savedProfile = readStorage<PlayerProfile | null>("profile", null);
    if (savedProfile) {
      setProfile(savedProfile);
      setStage("app");
    }

    const savedLive = readStorage<LiveMatchState | null>("liveMatch", null);
    if (savedLive) setLiveMatch(savedLive);

    const savedDraft = readStorage<LiveMatchState | null>("draftMatch", null);
    if (savedDraft) setDraftMatch(savedDraft);

    const savedMatches = readStorage<CompletedMatch[] | null>("matches", null);
    if (savedMatches) setMatches(savedMatches);

    const savedIous = readStorage<BetIOU[] | null>("ious", null);
    if (savedIous) setIous(savedIous);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const hydrateFromSupabase = async (uid: string) => {
      setAuthUserId(uid);
      const [dbProfile, dbCheckIns, dbMatches, dbIous, dbLeaderboard, dbSessions] =
        await Promise.all([
          fetchProfileFromDb(uid),
          fetchActiveCheckInsFromDb(),
          fetchRecentMatchesFromDb(),
          fetchBetLedgersFromDb(),
          fetchLeaderboardFromDb(uid),
          fetchClubSessionsFromDb(uid),
        ]);
      if (dbProfile) {
        setProfile(dbProfile);
        writeStorage("profile", dbProfile);
        setStage("app");
      } else {
        setStage("onboarding");
      }
      if (dbCheckIns.length > 0) setCourtPlayers(dbCheckIns);
      if (dbMatches.length > 0) setMatches(dbMatches);
      if (dbIous.length > 0) setIous(dbIous);
      if (dbLeaderboard.length > 0) setLeaderboard(dbLeaderboard);
      if (dbSessions.length > 0) setSessions(dbSessions);
    };

    getAuthUserId().then((uid) => {
      if (uid) void hydrateFromSupabase(uid);
    });

    const { data: authSub } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session?.user?.id) {
          void hydrateFromSupabase(session.user.id);
        } else {
          setAuthUserId(null);
        }
      }
    );

    const channel = supabase
      .channel("taradink-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "check_ins" },
        () => {
          void fetchActiveCheckInsFromDb().then((rows) => {
            if (rows.length > 0) setCourtPlayers(rows);
          });
        }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "matches" },
        (payload) => {
          const updated = payload.new as {
            id?: string;
            team_a_score?: number;
            team_b_score?: number;
            live_state_json?: Partial<LiveMatchState>;
          };
          setLiveMatch((curr) => {
            if (curr.id !== updated.id || !curr.viewerOnly) return curr;
            return {
              ...curr,
              scoreA: updated.team_a_score ?? curr.scoreA,
              scoreB: updated.team_b_score ?? curr.scoreB,
              servingTeam: updated.live_state_json?.servingTeam ?? curr.servingTeam,
              serverNumber: updated.live_state_json?.serverNumber ?? curr.serverNumber,
            };
          });
        }
      )
      .subscribe();

    return () => {
      authSub.subscription.unsubscribe();
      void supabase.removeChannel(channel);
    };
  }, []);

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      writeStorage("theme", next);
      return next;
    });
  };

  const handleToggleRsvp = (sessionId: string) => {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sessionId) return s;
        const nextGoing = !s.isGoing;
        if (authUserId) {
          void toggleSessionRsvpInDb(sessionId, authUserId, nextGoing);
        }
        return {
          ...s,
          isGoing: nextGoing,
          goingCount: Math.max(0, s.goingCount + (nextGoing ? 1 : -1)),
        };
      })
    );
  };

  const handleCreateClub = async (clubName: string) => {
    if (authUserId) {
      const created = await createClubInDb(authUserId, clubName);
      if (created) {
        const next = { ...profile, clubs: [created, ...profile.clubs] };
        setProfile(next);
        writeStorage("profile", next);
        return;
      }
    }
    const localClub = {
      id: `club-${Date.now()}`,
      name: clubName,
      role: "Admin" as const,
      inviteCode: `${clubName.slice(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
    };
    const next = { ...profile, clubs: [localClub, ...profile.clubs] };
    setProfile(next);
    writeStorage("profile", next);
  };

  const partnerSynergy = computeBestPartnerSynergy(matches);
  const handleTogglePair = (playerId: string) => {
    setCourtPlayers((prev) =>
      prev.map((p) => (p.id === playerId ? { ...p, selected: !p.selected } : p))
    );
  };

  const handleAddGuest = (name: string, tier: SkillTier) => {
    setCourtPlayers((prev) => [
      ...prev,
      {
        id: `guest-${Date.now()}`,
        name: `${name} (Guest)`,
        skillTier: tier,
        readySince: "Walk-in",
        isGuest: true,
        selected: true,
      },
    ]);
  };

  const handleStartMatch = (options: {
    mode: "1v1" | "2v2";
    courtName: string;
    betLabel: string;
    bonusPoints: number;
  }) => {
    const paired = courtPlayers.filter((p) => p.selected);
    const partner = paired[0]?.name.split(" ")[0] ?? "Marco";
    const opp1 = paired[1]?.name.split(" ")[0] ?? "Ken";
    const opp2 = paired[2]?.name.split(" ")[0] ?? "Bea";

    const nextMatch: LiveMatchState = {
      id: `match-${Date.now()}`,
      courtName: options.courtName || "Court 2",
      mode: options.mode,
      targetScore: 11,
      teamAName:
        options.mode === "1v1" ? profile.displayName : `You & ${partner}`,
      teamBName: options.mode === "1v1" ? opp1 : `${opp1} & ${opp2}`,
      scoreA: 0,
      scoreB: 0,
      servingTeam: "A",
      serverNumber: 2,
      scorerName: "You",
      scorerLockedToYou: true,
      bet: options.betLabel
        ? {
            label: options.betLabel,
            bonusPoints: options.bonusPoints,
            confirmedA: true,
            confirmedB: false,
          }
        : null,
      status: "live",
      updatedAt: new Date().toISOString(),
    };

    setLiveMatch(nextMatch);
    writeStorage("liveMatch", nextMatch);
    setActiveTab("score");

    if (authUserId) {
      void upsertCheckInToDb(authUserId, nextMatch.courtName, profile.skillTier);
      void createMatchInDb(authUserId, nextMatch).then((dbId) => {
        if (dbId) {
          const synced = { ...nextMatch, id: dbId };
          setLiveMatch(synced);
          writeStorage("liveMatch", synced);
        }
      });
    }
  };

  const handleUpdateMatch = (next: LiveMatchState) => {
    setLiveMatch(next);
    writeStorage("liveMatch", next);
    if (authUserId) void syncMatchToDb(next);
  };

  const handleSaveDraft = (draft: LiveMatchState) => {
    setDraftMatch(draft);
    writeStorage("draftMatch", draft);
  };

  const handleResumeDraft = () => {
    if (!draftMatch) return;
    const resumed: LiveMatchState = { ...draftMatch, status: "live" };
    setLiveMatch(resumed);
    setDraftMatch(null);
    writeStorage("liveMatch", resumed);
    writeStorage("draftMatch", null);
  };

  const handleDiscardDraft = () => {
    setDraftMatch(null);
    writeStorage("draftMatch", null);
  };

  const handleCompleteMatch = (finalMatch: LiveMatchState) => {
    const won = finalMatch.scoreA > finalMatch.scoreB;
    const stakesDelta =
      won && finalMatch.bet ? finalMatch.bet.bonusPoints : 0;

    const completed: CompletedMatch = {
      id: finalMatch.id,
      dateLabel: "Dec 26",
      courtName: finalMatch.courtName,
      mode: finalMatch.mode,
      teamAName: finalMatch.teamAName,
      teamBName: finalMatch.teamBName,
      scoreA: finalMatch.scoreA,
      scoreB: finalMatch.scoreB,
      wonByUser: won,
      betLabel: finalMatch.bet?.label,
      stakesDelta,
    };

    const nextMatches = [completed, ...matches];
    setMatches(nextMatches);
    writeStorage("matches", nextMatches);

    if (stakesDelta > 0) {
      const nextProfile = {
        ...profile,
        stakesPoints: profile.stakesPoints + stakesDelta,
      };
      setProfile(nextProfile);
      writeStorage("profile", nextProfile);
    }

    if (finalMatch.bet) {
      const newIou: BetIOU = {
        id: `iou-${Date.now()}`,
        counterparty: finalMatch.teamBName,
        direction: won ? "owed_to_you" : "you_owe",
        stakeLabel: finalMatch.bet.label,
        dateLabel: "Dec 26",
        status: "pending",
      };
      const nextIous = [newIou, ...ious];
      setIous(nextIous);
      writeStorage("ious", nextIous);
    }

    setDraftMatch(null);
    writeStorage("draftMatch", null);
    if (authUserId) void syncMatchToDb(finalMatch);
  };

  const handleSettleIou = (iouId: string) => {
    const next = ious.map((i) =>
      i.id === iouId ? { ...i, status: "settled" as const } : i
    );
    setIous(next);
    writeStorage("ious", next);
    if (authUserId) void updateBetLedgerInDb(iouId, "settled");
  };

  const handleDisputeIou = (iouId: string, note: string) => {
    const next = ious.map((i) =>
      i.id === iouId
        ? { ...i, status: "disputed" as const, disputeNote: note }
        : i
    );
    setIous(next);
    writeStorage("ious", next);
    if (authUserId) void updateBetLedgerInDb(iouId, "disputed", note);
  };

  const handleGoogleSignIn = async () => {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin },
      });
      if (!error) return;
    }
    setStage("onboarding");
  };

  const handleMagicLink = async (email: string) => {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: window.location.origin },
      });
    }
    setStage("onboarding");
  };

  if (stage === "entry") {
    return (
      <EntryScreen
        onGoogleSignIn={handleGoogleSignIn}
        onMagicLink={handleMagicLink}
        onGuestQuickScore={() => setStage("guest-setup")}
        onJoinWithCode={() => setStage("join-code")}
      />
    );
  }

  if (stage === "join-code") {
    return (
      <JoinCodeScreen
        onViewLiveScore={(_code, remoteMatch) => {
          setLiveMatch(
            remoteMatch ?? {
              ...INITIAL_LIVE_MATCH,
              viewerOnly: true,
              scorerName: "Alex D.",
            }
          );
          setStage("app");
          setActiveTab("score");
        }}
        onJoinClub={() => {
          setStage("onboarding");
        }}
        onQuickGuest={() => setStage("guest-setup")}
        onBack={() => setStage("entry")}
      />
    );
  }

  if (stage === "guest-setup") {
    return (
      <GuestSetupScreen
        onContinue={(displayName, mode) => {
          setProfile({ ...DEFAULT_PROFILE, isGuest: true, displayName });
          setLiveMatch({
            ...INITIAL_LIVE_MATCH,
            mode,
            scoreA: 0,
            scoreB: 0,
            teamAName: mode === "1v1" ? displayName : `${displayName} & Marco`,
            isGuestMatch: true,
            viewerOnly: false,
            bet: null,
          });
          setStage("app");
          setActiveTab("score");
        }}
        onBack={() => setStage("entry")}
      />
    );
  }

  if (stage === "onboarding") {
    return (
      <OnboardingScreen
        initialName={profile.displayName}
        initialTier={profile.skillTier}
        onComplete={(displayName, skillTier) => {
          const next = { ...profile, displayName, skillTier, isGuest: false };
          setProfile(next);
          writeStorage("profile", next);
          setStage("app");
          setActiveTab("play");
          if (authUserId) {
            void upsertProfileToDb(authUserId, displayName, skillTier).then(
              (dbProf) => {
                if (dbProf) {
                  setProfile(dbProf);
                  writeStorage("profile", dbProf);
                }
              }
            );
          }
        }}
      />
    );
  }

  return (
    <div className="flex min-h-[100svh] flex-col bg-[var(--surface-canvas)]">
      {activeTab === "play" && (
        <PlayScreen
          scope={scope}
          onToggleScope={setScope}
          players={courtPlayers}
          sessions={sessions}
          onToggleRsvp={handleToggleRsvp}
          onTogglePair={handleTogglePair}
          onAddGuest={handleAddGuest}
          onStartMatch={handleStartMatch}
        />
      )}

      {activeTab === "score" && (
        <ScoreScreen
          match={liveMatch}
          draftMatch={draftMatch}
          onUpdateMatch={handleUpdateMatch}
          onSaveDraft={handleSaveDraft}
          onResumeDraft={handleResumeDraft}
          onDiscardDraft={handleDiscardDraft}
          onCompleteMatch={handleCompleteMatch}
          onKeepGuestAccount={() => setStage("entry")}
        />
      )}

      {activeTab === "stats" && (
        <StatsScreen
          profile={profile}
          ious={ious}
          leaderboard={leaderboard}
          partnerSynergy={partnerSynergy}
          onSettleIou={handleSettleIou}
          onDisputeIou={handleDisputeIou}
        />
      )}

      {activeTab === "profile" && (
        <ProfileScreen
          profile={profile}
          matches={matches}
          darkMode={darkMode}
          onToggleDarkMode={toggleDarkMode}
          onOpenStoryCard={(tpl) => setStoryModal(tpl)}
          onCreateClub={handleCreateClub}
          onSignOut={async () => {
            const supabase = createSupabaseBrowserClient();
            if (supabase) await supabase.auth.signOut();
            writeStorage("profile", null);
            setStage("entry");
          }}
        />
      )}

      <BottomNav
        activeTab={activeTab}
        onSelect={setActiveTab}
        hasDraft={draftMatch !== null}
      />

      {storyModal && (
        <StoryCardModal
          template={storyModal}
          onChangeTemplate={setStoryModal}
          onClose={() => setStoryModal(null)}
          profile={profile}
          matches={matches}
        />
      )}
    </div>
  );
}
