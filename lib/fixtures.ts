"use client";

import { Team, Match } from "@/types/tournament";

interface ValidationResult {
  isValid: boolean;
  message?: string;
}

interface GenerateFixturesResult {
  success: boolean;
  fixtures: Match[];
  message?: string;
}

function validateTeamsConfiguration(teams: Team[]): ValidationResult {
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

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function generateInitialRounds(teams: Team[], group: string): Match[] {
  const fixtures: Match[] = [];
  const availableTeams = shuffleArray([...teams]);
  
  // For the first two matches, ensure 4 different teams play
  if (availableTeams.length >= 4) {
    // First match
    fixtures.push({
      id: crypto.randomUUID(),
      homeTeam: availableTeams[0],
      awayTeam: availableTeams[1],
      group,
      completed: false
    });
    
    // Second match with remaining teams
    fixtures.push({
      id: crypto.randomUUID(),
      homeTeam: availableTeams[2],
      awayTeam: availableTeams[3],
      group,
      completed: false
    });
  } else if (availableTeams.length >= 2) {
    // Just one match for small groups
    fixtures.push({
      id: crypto.randomUUID(),
      homeTeam: availableTeams[0],
      awayTeam: availableTeams[1],
      group,
      completed: false
    });
  }
  
  return fixtures;
}

export function generateFixtures(teams: Team[], group: string): GenerateFixturesResult {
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

    const n = teams.length;
    const maxMatchesPerTeam = n - 1;
    const totalMatches = Math.floor((n * maxMatchesPerTeam) / 2);

    // Generate first two matches with no repeated teams
    const fixtures = generateInitialRounds(teams, group);
    if (fixtures.length < Math.min(2, totalMatches)) {
      return {
        success: false,
        fixtures: [],
        message: "Failed to generate initial fixtures. Please try again."
      };
    }

    // Track used team pairs to avoid duplicates
    const usedPairs = new Set<string>();
    fixtures.forEach(match => {
      usedPairs.add(`${match.homeTeam.id}-${match.awayTeam.id}`);
      usedPairs.add(`${match.awayTeam.id}-${match.homeTeam.id}`);
    });

    // Maximum attempts to find a valid schedule
    const maxAttempts = 1000;
    let attempts = 0;

    // Generate remaining fixtures
    while (fixtures.length < totalMatches && attempts < maxAttempts) {
      let validMatchFound = false;
      attempts++;

      // Try to find a valid match
      for (let i = 0; i < n && !validMatchFound; i++) {
        for (let j = i + 1; j < n && !validMatchFound; j++) {
          const homeTeam = teams[i];
          const awayTeam = teams[j];
          
          // Skip if teams have already played each other
          if (usedPairs.has(`${homeTeam.id}-${awayTeam.id}`)) {
            continue;
          }

          // Count matches for each team
          const homeTeamMatches = fixtures.filter(m => 
            m.homeTeam.id === homeTeam.id || m.awayTeam.id === homeTeam.id
          ).length;
          
          const awayTeamMatches = fixtures.filter(m => 
            m.homeTeam.id === awayTeam.id || m.awayTeam.id === awayTeam.id
          ).length;

          if (homeTeamMatches >= maxMatchesPerTeam || awayTeamMatches >= maxMatchesPerTeam) {
            continue;
          }

          // Add the match
          fixtures.push({
            id: crypto.randomUUID(),
            homeTeam,
            awayTeam,
            group,
            completed: false
          });

          usedPairs.add(`${homeTeam.id}-${awayTeam.id}`);
          usedPairs.add(`${awayTeam.id}-${homeTeam.id}`);
          validMatchFound = true;
        }
      }
      
      // If no valid match found after trying all combinations
      if (!validMatchFound) {
        // Try one more time with the next iteration
        continue;
      }
    }

    // Validate final schedule
    if (fixtures.length < totalMatches) {
      return {
        success: false,
        fixtures: [],
        message: "Could not generate a valid schedule that meets all requirements. Please try again."
      };
    }

    // Verify all teams have equal matches
    const matchCounts = new Map<string, number>();
    teams.forEach(team => {
      const count = fixtures.filter(m => 
        m.homeTeam.id === team.id || m.awayTeam.id === team.id
      ).length;
      matchCounts.set(team.id, count);
    });

    const allEqual = Array.from(matchCounts.values()).every(count => count === maxMatchesPerTeam);
    if (!allEqual) {
      return {
        success: false,
        fixtures: [],
        message: "Could not generate a balanced schedule. Please try again."
      };
    }

    return {
      success: true,
      fixtures: shuffleArray(fixtures)
    };
  } catch (error) {
    return {
      success: false,
      fixtures: [],
      message: error instanceof Error ? error.message : "An unexpected error occurred"
    };
  }
}