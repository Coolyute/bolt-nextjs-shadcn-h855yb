"use client";

import { Match } from "@/types/tournament";
import MatchCard from "./MatchCard";

interface MatchListProps {
  matches: Match[];
  groupTitle?: string;
  showPenalties?: boolean;
  onUpdateScore: (
    matchId: string,
    homeScore: number,
    awayScore: number,
    homePenalties?: number,
    awayPenalties?: number
  ) => void;
}

export default function MatchList({
  matches,
  groupTitle,
  showPenalties,
  onUpdateScore
}: MatchListProps) {
  return (
    <div className="space-y-4">
      {groupTitle && (
        <h3 className="text-lg font-semibold">{groupTitle}</h3>
      )}
      <div className="grid gap-4">
        {matches.map((match) => (
          <MatchCard
            key={match.id}
            match={match}
            showPenalties={showPenalties}
            onUpdateScore={onUpdateScore}
          />
        ))}
      </div>
    </div>
  );
}