"use client";

import { KnockoutStageInfo } from "./types";

export function determineKnockoutStage(teamCount: number): KnockoutStageInfo {
  if (teamCount <= 0) {
    throw new Error("Team count must be a positive number");
  }

  if (teamCount <= 4) {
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