"use client";

import { Team } from "@/types/tournament";

export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function calculateRequiredMatches(teamCount: number): {
  matchesPerTeam: number;
  totalMatches: number;
  homeMatchesPerTeam: number;
} {
  // For odd number of teams, each team plays every other team once
  // For even number of teams, each team plays every other team once except one
  const matchesPerTeam = teamCount - 1;
  const totalMatches = Math.floor((teamCount * matchesPerTeam) / 2);
  const homeMatchesPerTeam = Math.ceil(matchesPerTeam / 2);

  return {
    matchesPerTeam,
    totalMatches,
    homeMatchesPerTeam
  };
}

export function getPossibleOpponents(
  team: Team,
  teams: Team[],
  usedPairs: Set<string>
): Team[] {
  return teams.filter(opponent => 
    opponent.id !== team.id && 
    !usedPairs.has(`${team.id}-${opponent.id}`) &&
    !usedPairs.has(`${opponent.id}-${team.id}`)
  );
}

export function markPairAsUsed(
  team1: Team,
  team2: Team,
  usedPairs: Set<string>
): void {
  usedPairs.add(`${team1.id}-${team2.id}`);
  usedPairs.add(`${team2.id}-${team1.id}`);
}

export function getTeamLastMatch(team: Team, fixtures: Match[], beforeIndex: number): number {
  for (let i = beforeIndex - 1; i >= 0; i--) {
    const match = fixtures[i];
    if (match.homeTeam.id === team.id || match.awayTeam.id === team.id) {
      return i;
    }
  }
  return -1;
}

export function getMatchGap(team: Team, fixtures: Match[], currentIndex: number): number {
  const lastMatchIndex = getTeamLastMatch(team, fixtures, currentIndex);
  return lastMatchIndex === -1 ? Infinity : currentIndex - lastMatchIndex;
}