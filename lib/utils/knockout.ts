"use client";

import { Team, Match } from "@/types/tournament";

export interface KnockoutStageInfo {
  stage: "semi-finals" | "quarter-finals";
  teamsAdvancing: number;
  message: string;
}

export function determineKnockoutStage(teamCount: number): KnockoutStageInfo {
  if (teamCount <= 0) {
    throw new Error("Team count must be a positive number");
  }

  if (teamCount <= 9) {
    return {
      stage: "semi-finals",
      teamsAdvancing: 4,
      message: "Top 4 teams proceed to the Semi-Final stage"
    };
  }

  return {
    stage: "quarter-finals",
    teamsAdvancing: 8,
    message: "Top 8 teams proceed to the Quarter-Final stage"
  };
}

export function getQualifiedTeams(teams: Team[], count: number): Team[] {
  // Sort teams by points, goal difference, and goals scored
  return [...teams]
    .sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      const bGD = b.goalsFor - b.goalsAgainst;
      const aGD = a.goalsFor - a.goalsAgainst;
      if (bGD !== aGD) return bGD - aGD;
      return b.goalsFor - a.goalsFor;
    })
    .slice(0, count);
}

export function generateSemiFinalMatches(qualifiedTeams: Team[]): Match[] {
  if (qualifiedTeams.length !== 4) {
    throw new Error("Semi-finals require exactly 4 teams");
  }

  return [
    {
      id: crypto.randomUUID(),
      homeTeam: qualifiedTeams[0],
      awayTeam: qualifiedTeams[3],
      round: "semi",
      completed: false
    },
    {
      id: crypto.randomUUID(),
      homeTeam: qualifiedTeams[1],
      awayTeam: qualifiedTeams[2],
      round: "semi",
      completed: false
    }
  ];
}

export function generateQuarterFinalMatches(qualifiedTeams: Team[]): Match[] {
  if (qualifiedTeams.length !== 8) {
    throw new Error("Quarter-finals require exactly 8 teams");
  }

  return [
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
}