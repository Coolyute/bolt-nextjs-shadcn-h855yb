"use client";

import { Team, Match } from "@/types/tournament";

export function hasConsecutiveMatches(team: Team, fixtures: Match[], currentIndex: number): boolean {
  if (currentIndex === 0) return false;
  
  const previousMatch = fixtures[currentIndex - 1];
  return previousMatch.homeTeam.id === team.id || previousMatch.awayTeam.id === team.id;
}

export function hasThreeConsecutiveMatches(team: Team, fixtures: Match[], currentIndex: number): boolean {
  if (currentIndex < 2) return false;
  
  const previousMatch = fixtures[currentIndex - 1];
  const twoBefore = fixtures[currentIndex - 2];
  
  return (previousMatch.homeTeam.id === team.id || previousMatch.awayTeam.id === team.id) &&
         (twoBefore.homeTeam.id === team.id || twoBefore.awayTeam.id === team.id);
}

export function getHeadToHead(team1: Team, team2: Team, fixtures: Match[]): number {
  return fixtures.filter(match => 
    (match.homeTeam.id === team1.id && match.awayTeam.id === team2.id) ||
    (match.homeTeam.id === team2.id && match.awayTeam.id === team1.id)
  ).length;
}

export function getTeamMatchCount(team: Team, fixtures: Match[]): number {
  return fixtures.filter(match => 
    match.homeTeam.id === team.id || match.awayTeam.id === team.id
  ).length;
}

export function getHomeMatchCount(team: Team, fixtures: Match[]): number {
  return fixtures.filter(match => match.homeTeam.id === team.id).length;
}