"use client";

import { Team, Match } from "@/types/tournament";
import { KnockoutMatchGenerationResult } from "./types";

export function generateSemiFinalMatches(qualifiedTeams: Team[]): KnockoutMatchGenerationResult {
  try {
    if (qualifiedTeams.length !== 4) {
      return {
        success: false,
        matches: [],
        error: `Semi-finals require exactly 4 teams, got ${qualifiedTeams.length}`
      };
    }

    const matches: Match[] = [
      {
        id: crypto.randomUUID(),
        homeTeam: qualifiedTeams[0], // 1st place
        awayTeam: qualifiedTeams[3], // 4th place
        round: "semi",
        completed: false
      },
      {
        id: crypto.randomUUID(),
        homeTeam: qualifiedTeams[1], // 2nd place
        awayTeam: qualifiedTeams[2], // 3rd place
        round: "semi",
        completed: false
      }
    ];

    return { success: true, matches };
  } catch (error) {
    return {
      success: false,
      matches: [],
      error: error instanceof Error ? (error.message || "Failed to generate semi-final matches") : "Failed to generate semi-final matches"
    };
  }
}

export function generateQuarterFinalMatches(qualifiedTeams: Team[]): KnockoutMatchGenerationResult {
  try {
    if (qualifiedTeams.length !== 8) {
      return {
        success: false,
        matches: [],
        error: `Quarter-finals require exactly 8 teams, got ${qualifiedTeams.length}`
      };
    }

    const matches: Match[] = [
      // 1st vs 8th
      {
        id: crypto.randomUUID(),
        homeTeam: qualifiedTeams[0],
        awayTeam: qualifiedTeams[7],
        round: "quarter",
        completed: false
      },
      // 4th vs 5th
      {
        id: crypto.randomUUID(),
        homeTeam: qualifiedTeams[3],
        awayTeam: qualifiedTeams[4],
        round: "quarter",
        completed: false
      },
      // 2nd vs 7th
      {
        id: crypto.randomUUID(),
        homeTeam: qualifiedTeams[1],
        awayTeam: qualifiedTeams[6],
        round: "quarter",
        completed: false
      },
      // 3rd vs 6th
      {
        id: crypto.randomUUID(),
        homeTeam: qualifiedTeams[2],
        awayTeam: qualifiedTeams[5],
        round: "quarter",
        completed: false
      }
    ];

    return { success: true, matches };
  } catch (error) {
    const errorMessage = error instanceof Error && error.message
      ? error.message
      : "An unexpected error occurred while generating quarter-final matches";

    console.error("Error in generateQuarterFinalMatches:", error);

    return {
      success: false,
      matches: [],
      error: errorMessage
    };
  }
}