"use client";

import { Team, Match } from "@/types/tournament";

export type KnockoutStageType = "semi-finals" | "quarter-finals";

export interface KnockoutStageInfo {
  stage: KnockoutStageType;
  teamsAdvancing: number;
  message: string;
}

export interface KnockoutMatchGenerationResult {
  success: boolean;
  matches: Match[];
  error?: string;
}