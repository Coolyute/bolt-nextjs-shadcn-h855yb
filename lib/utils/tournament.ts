"use client";

import { Team, Match } from "@/types/tournament";

export function getUniqueGroups(teams: Team[]): string[] {
  return Array.from(new Set(teams.map(team => team.group).filter(Boolean))).sort() as string[];
}

export function getTeamsByGroup(teams: Team[], group: string): Team[] {
  return teams
    .filter((team) => team.group === group)
    .sort((a, b) => b.points - a.points || (b.goalsFor - b.goalsAgainst) - (a.goalsFor - a.goalsAgainst));
}

export function getMatchesByGroup(matches: Match[], group: string): Match[] {
  return matches.filter(match => match.group === group);
}

export function getMatchesByRound(matches: Match[], round: Match['round']): Match[] {
  return matches.filter(match => match.round === round);
}

export function getWinnerFromMatch(match: Match): string {
  if (!match.completed) return '';
  
  if (match.homePenalties !== undefined && match.awayPenalties !== undefined) {
    return match.homePenalties > match.awayPenalties ? match.homeTeam.name : match.awayTeam.name;
  }
  
  return match.homeScore! > match.awayScore! ? match.homeTeam.name : match.awayTeam.name;
}