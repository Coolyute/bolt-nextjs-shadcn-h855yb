"use client";

export interface Player {
  id: string;
  name: string;
  number: number;
  position?: string;
  goals?: number;
}

export interface Team {
  id: string;
  name: string;
  group?: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
  players: Player[];
}

export interface Match {
  id: string;
  homeTeam: Team;
  awayTeam: Team;
  homeScore?: number;
  awayScore?: number;
  homePenalties?: number;
  awayPenalties?: number;
  completed: boolean;
  group?: string;
  round?: "quarter" | "semi" | "third" | "final";
  scorers?: {
    homeTeam: string[];
    awayTeam: string[];
  };
}

export interface QuarterGroups {
  groupX: Team[];
  groupY: Team[];
}

export interface KnockoutStageConfig {
  type: "quarter-finals" | "semi-finals";
  qualifiedTeams: Team[];
}