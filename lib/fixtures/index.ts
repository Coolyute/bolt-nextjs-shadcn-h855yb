"use client";

import { Team, Match } from "@/types/tournament";
import { GenerateFixturesResult } from "./types";
import { validateTeamsConfiguration, validateScheduleBalance } from "./validation";
import { generateInitialRounds, generateRemainingFixtures } from "./generator";
import { calculateRequiredMatches } from "./utils";

export async function generateFixtures(teams: Team[], group: string): Promise<GenerateFixturesResult> {
  try {
    // Validate team configuration
    const validation = validateTeamsConfiguration(teams);
    if (!validation.isValid) {
      return {
        success: false,
        fixtures: [],
        message: validation.message
      };
    }

    // Calculate required matches
    const { matchesPerTeam, totalMatches } = calculateRequiredMatches(teams.length);

    // Use the new balanced fixture generation
    const { generateBalancedFixtures } = await import('./generator');
    const allFixtures = generateBalancedFixtures(teams, group);

    // Validate final schedule
    if (allFixtures.length < totalMatches) {
      return {
        success: false,
        fixtures: [],
        message: "Could not generate a complete schedule. Please try again."
      };
    }

    // Verify schedule balance
    const balanceValidation = validateScheduleBalance(teams, allFixtures, matchesPerTeam);
    if (!balanceValidation.isValid) {
      return {
        success: false,
        fixtures: [],
        message: balanceValidation.message
      };
    }

    return {
      success: true,
      fixtures: allFixtures
    };
  } catch (error) {
    return {
      success: false,
      fixtures: [],
      message: error instanceof Error ? error.message : "An unexpected error occurred"
    };
  }
}

export * from "./types";
export * from "./rules";
export * from "./validation";
export * from "./generator";
export * from "./utils";