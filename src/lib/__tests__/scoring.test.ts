import assert from "node:assert/strict";
import test from "node:test";
import {
  applyRallyPoint,
  applySideOut,
  computeBestPartnerSynergy,
  formatCallout,
  isMatchFinished,
} from "../scoring.ts";
import type { CompletedMatch, LiveMatchState } from "../types.ts";

const baseMatch = (): LiveMatchState => ({
  id: "m1",
  courtName: "Court 2",
  mode: "2v2",
  targetScore: 11,
  teamAName: "Alex & Marco",
  teamBName: "Ken & Bea",
  scoreA: 9,
  scoreB: 7,
  servingTeam: "A",
  serverNumber: 2,
  scorerName: "You",
  scorerLockedToYou: true,
  bet: null,
  status: "live",
  updatedAt: "2026-12-27T00:00:00.000Z",
});

test("formatCallout formats serving score first", () => {
  const m = baseMatch();
  assert.equal(formatCallout(m), "09–07–2");
  assert.equal(formatCallout({ ...m, servingTeam: "B", serverNumber: 1 }), "07–09–1");
});

test("applyRallyPoint increments serving team or advances side-out", () => {
  const m = baseMatch();
  const afterA = applyRallyPoint(m, "A");
  assert.equal(afterA.scoreA, 10);
  assert.equal(afterA.servingTeam, "A");

  // Team B wins rally while Team A is on Server 2 -> switches serve to Team B Server 1
  const afterB = applyRallyPoint(m, "B");
  assert.equal(afterB.scoreB, 7);
  assert.equal(afterB.servingTeam, "B");
  assert.equal(afterB.serverNumber, 1);

  // Team A wins rally while Team B is on Server 1 -> Team B advances to Server 2
  const bServer2 = applyRallyPoint(afterB, "A");
  assert.equal(bServer2.servingTeam, "B");
  assert.equal(bServer2.serverNumber, 2);
});

test("applySideOut switches serve properly in doubles and singles", () => {
  const doubles = { ...baseMatch(), servingTeam: "A" as const, serverNumber: 1 as const };
  const s2 = applySideOut(doubles);
  assert.equal(s2.servingTeam, "A");
  assert.equal(s2.serverNumber, 2);

  const switched = applySideOut(s2);
  assert.equal(switched.servingTeam, "B");
  assert.equal(switched.serverNumber, 1);

  const singles = { ...doubles, mode: "1v1" as const };
  const singlesSwitch = applySideOut(singles);
  assert.equal(singlesSwitch.servingTeam, "B");
  assert.equal(singlesSwitch.serverNumber, 1);
});

test("isMatchFinished enforces targetScore and win-by-2", () => {
  assert.equal(isMatchFinished({ scoreA: 11, scoreB: 10, targetScore: 11 }), false);
  assert.equal(isMatchFinished({ scoreA: 12, scoreB: 10, targetScore: 11 }), true);
  assert.equal(isMatchFinished({ scoreA: 11, scoreB: 8, targetScore: 11 }), true);
  assert.equal(isMatchFinished({ scoreA: 14, scoreB: 12, targetScore: 15 }), false);
});

test("computeBestPartnerSynergy finds top doubles partner", () => {
  const matches: CompletedMatch[] = [
    {
      id: "1",
      dateLabel: "Dec 25",
      courtName: "Track 30th",
      mode: "2v2",
      teamAName: "Alex & Marco",
      teamBName: "Ken & Bea",
      scoreA: 11,
      scoreB: 8,
      wonByUser: true,
      stakesDelta: 25,
    },
    {
      id: "2",
      dateLabel: "Dec 24",
      courtName: "Track 30th",
      mode: "2v2",
      teamAName: "Alex & Marco",
      teamBName: "Jules & Sam",
      scoreA: 11,
      scoreB: 6,
      wonByUser: true,
      stakesDelta: 0,
    },
    {
      id: "3",
      dateLabel: "Dec 23",
      courtName: "Track 30th",
      mode: "2v2",
      teamAName: "Alex & Bea",
      teamBName: "Ken & Sam",
      scoreA: 8,
      scoreB: 11,
      wonByUser: false,
      stakesDelta: 0,
    },
  ];
  const best = computeBestPartnerSynergy(matches);
  assert.deepEqual(best, {
    partnerName: "Marco",
    wins: 2,
    played: 2,
    winRatePct: 100,
  });
});
