"use client";

import { Team } from "@/types/tournament";

export function getQualifiedTeams(teams: Team[], count: number): Team[] {
  if (count <= 0) {
    throw new Error("Number of qualifying teams must be positive");
  }

  if (count > teams.length) {
    throw new Error(`Cannot qualify ${count} teams from a pool of ${teams.length}. Make sure all group stage matches are completed.`);
  }

  // Filter out teams that haven't played any matches
  const teamsWithMatches = teams.filter(team => team.played > 0);
  
  if (teamsWithMatches.length < count) {
    throw new Error(`Only ${teamsWithMatches.length} teams have completed matches, but ${count} teams are needed. Complete all group stage matches first.`);
  }

  // Sort teams by points, goal difference, and goals scored
  return [...teamsWithMatches]
    .sort((a, b) => {
      // Primary: Points
      if (b.points !== a.points) return b.points - a.points;
      
      // Secondary: Goal Difference
      const bGD = b.goalsFor - b.goalsAgainst;
      const aGD = a.goalsFor - a.goalsAgainst;
      if (bGD !== aGD) return bGD - aGD;
      
      // Tertiary: Goals Scored
      if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
      
      // Final: Alphabetical by team name
      return a.name.localeCompare(b.name);
    })
    .slice(0, count);
}