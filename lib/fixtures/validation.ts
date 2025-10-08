"use client";

import { Team, Match } from "@/types/tournament";
import { ValidationResult } from "./types";

export function validateTeamsConfiguration(teams: Team[]): ValidationResult {
  if (teams.length < 2) {
    return {
      isValid: false,
      message: "At least 2 teams are required to generate fixtures"
    };
  }
  
  if (teams.length > 8) {
    return {
      isValid: false,
      message: "Maximum 8 teams allowed per group"
    };
  }
  
  return { isValid: true };
}

export function validateScheduleBalance(teams: Team[], fixtures: Match[], maxMatchesPerTeam: number): ValidationResult {
  const matchCounts = new Map<string, number>();
  
  teams.forEach(team => {
    const count = fixtures.filter(match => 
      match.homeTeam.id === team.id || match.awayTeam.id === team.id
    ).length;
    matchCounts.set(team.id, count);
  });

  const allEqual = Array.from(matchCounts.values()).every(count => count === maxMatchesPerTeam);
  
  if (!allEqual) {
    return {
      isValid: false,
      message: "Schedule is not balanced. Not all teams have the same number of matches."
    };
  }

  return { isValid: true };
}