"use client";

import { Team, Match } from "@/types/tournament";
import { MatchPair } from "./types";
import { shuffleArray, calculateRequiredMatches } from "./utils";

function createMatch(homeTeam: Team, awayTeam: Team, group: string): Match {
  return {
    id: crypto.randomUUID(),
    homeTeam,
    awayTeam,
    group,
    completed: false
  };
}

// Round-robin tournament generation using a more balanced approach
export function generateInitialRounds(teams: Team[], group: string): Match[] {
  // For initial rounds, we'll generate the first round of matches
  return generateAllFixtures(teams, group).slice(0, Math.floor(teams.length / 2));
}

export function generateRemainingFixtures(
  teams: Team[],
  group: string,
  existingFixtures: Match[]
): Match[] {
  // Generate all fixtures and return them
  return generateAllFixtures(teams, group);
}

function generateAllFixtures(teams: Team[], group: string): Match[] {
  const n = teams.length;
  const fixtures: Match[] = [];
  
  if (n < 2) return fixtures;

  // For odd number of teams, add a "bye" placeholder
  const playingTeams = [...teams];
  const hasOddTeams = n % 2 === 1;
  
  if (hasOddTeams) {
    // Add a dummy team for bye rounds
    playingTeams.push({ 
      id: 'bye', 
      name: 'BYE', 
      played: 0, won: 0, drawn: 0, lost: 0, 
      goalsFor: 0, goalsAgainst: 0, points: 0, players: [] 
    } as Team);
  }

  const totalTeams = playingTeams.length;
  const rounds = totalTeams - 1;
  const matchesPerRound = totalTeams / 2;

  // Use circle method for round-robin tournament
  for (let round = 0; round < rounds; round++) {
    const roundMatches: Match[] = [];
    
    for (let match = 0; match < matchesPerRound; match++) {
      let home: number, away: number;
      
      if (match === 0) {
        // First match of each round: team 0 vs team based on round
        home = 0;
        away = round + 1;
      } else {
        // Calculate positions using circle rotation
        const pos1 = round - match + 1;
        const pos2 = round + match + 1;
        
        home = pos1 <= 0 ? pos1 + totalTeams - 1 : pos1;
        away = pos2 >= totalTeams ? pos2 - totalTeams + 1 : pos2;
      }
      
      const homeTeam = playingTeams[home];
      const awayTeam = playingTeams[away];
      
      // Skip matches involving the BYE team
      if (homeTeam.id !== 'bye' && awayTeam.id !== 'bye') {
        roundMatches.push(createMatch(homeTeam, awayTeam, group));
      }
    }
    
    fixtures.push(...roundMatches);
  }

  // Shuffle the final order while maintaining round structure
  return shuffleArray(fixtures);
}

// Alternative implementation using a simpler approach for better balance
export function generateBalancedFixtures(teams: Team[], group: string): Match[] {
  const fixtures: Match[] = [];
  const n = teams.length;
  
  if (n < 2) return fixtures;

  // Use proper round-robin algorithm for balanced fixtures
  return generateRoundRobinFixtures(teams, group);
}

function generateRoundRobinFixtures(teams: Team[], group: string): Match[] {
  const fixtures: Match[] = [];
  const n = teams.length;
  
  // For each team, play against every other team exactly once
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      // Alternate home/away to create balance
      const isHomeFirst = Math.random() < 0.5;
      const homeTeam = isHomeFirst ? teams[i] : teams[j];
      const awayTeam = isHomeFirst ? teams[j] : teams[i];
      
      fixtures.push(createMatch(homeTeam, awayTeam, group));
    }
  }

  // Shuffle the fixture order while maintaining the balanced pairings
  return shuffleArray(fixtures);
}