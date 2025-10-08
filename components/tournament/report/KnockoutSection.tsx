"use client";

import { Match } from "@/types/tournament";
import { Card } from "@/components/ui/card";
import { MatchResult } from "./MatchResult";

interface KnockoutSectionProps {
  matches: Match[];
}

export function KnockoutSection({ matches }: KnockoutSectionProps) {
  const final = matches.find(m => m.round === "final");

  return (
    <Card className="p-6 print-page">
      <h2 className="text-2xl font-semibold mb-6">Knockout Stage</h2>
      <div className="space-y-8">
        <div>
          <h3 className="text-lg font-semibold mb-4">Semi-Finals</h3>
          <div className="space-y-4">
            {matches
              .filter((m) => m.round === "semi")
              .map((match) => (
                <MatchResult key={match.id} match={match} />
              ))}
          </div>
        </div>

        {matches.find((m) => m.round === "third") && (
          <div>
            <h3 className="text-lg font-semibold mb-4">Third Place Play-off</h3>
            <MatchResult
              match={matches.find((m) => m.round === "third")!}
            />
          </div>
        )}

        {final && (
          <div>
            <h3 className="text-lg font-semibold mb-4">Final</h3>
            <MatchResult match={final} />
          </div>
        )}

        {final?.completed && (
          <div className="text-center mt-8">
            <h2 className="text-3xl font-bold text-primary">
              🏆 Tournament Winner: {
                final.homeScore! > final.awayScore!
                  ? final.homeTeam.name
                  : final.awayTeam.name
              }
            </h2>
          </div>
        )}
      </div>
    </Card>
  );
}