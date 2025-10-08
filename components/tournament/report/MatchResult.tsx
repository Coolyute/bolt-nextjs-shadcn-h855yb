"use client";

import { Match } from "@/types/tournament";
import { cn } from "@/lib/utils";

interface MatchResultProps {
  match: Match;
  className?: string;
}

export function MatchResult({ match, className }: MatchResultProps) {
  return (
    <div className={cn("grid grid-cols-[1fr,auto,1fr] gap-4 py-3 match-result", className)}>
      <span className="text-right font-medium truncate">{match.homeTeam.name}</span>
      <div className="flex items-center justify-center min-w-[100px] font-bold">
        {match.completed ? (
          <div className="flex items-center gap-2">
            <span>{match.homeScore}</span>
            <span className="text-muted-foreground">-</span>
            <span>{match.awayScore}</span>
            {match.homePenalties !== undefined && match.awayPenalties !== undefined && (
              <span className="text-sm text-muted-foreground ml-1">
                ({match.homePenalties} - {match.awayPenalties} pen.)
              </span>
            )}
          </div>
        ) : (
          <span className="text-muted-foreground">vs</span>
        )}
      </div>
      <span className="text-left font-medium truncate">{match.awayTeam.name}</span>
    </div>
  );
}