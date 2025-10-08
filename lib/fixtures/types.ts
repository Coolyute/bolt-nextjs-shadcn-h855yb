"use client";

import { Team, Match } from "@/types/tournament";

export interface ValidationResult {
  isValid: boolean;
  message?: string;
}

export interface GenerateFixturesResult {
  success: boolean;
  fixtures: Match[];
  message?: string;
}

export interface MatchPair {
  homeTeam: Team;
  awayTeam: Team;
}