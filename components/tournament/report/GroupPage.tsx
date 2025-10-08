"use client";

import { Team, Match } from "@/types/tournament";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { TeamList } from "./TeamList";
import { StandingsTable } from "./StandingsTable";
import { MatchResult } from "./MatchResult";

interface GroupPageProps {
  group: string;
  teams: Team[];
  matches: Match[];
}

export function GroupPage({ group, teams, matches }: GroupPageProps) {
  const groupTeams = teams.filter(team => team.group === group);
  const groupMatches = matches.filter(match => match.group === group);

  return (
    <div className="print-page">
      <Card className="p-6">
        <h2 className="text-2xl font-semibold mb-6">Group {group}</h2>
        
        <div className="space-y-8">
          <TeamList group={group} teams={groupTeams} />
          
          <Separator />

          <div>
            <h3 className="text-lg font-semibold mb-4">Standings</h3>
            <StandingsTable teams={groupTeams} group={group} />
          </div>

          <Separator />

          <div>
            <h3 className="text-lg font-semibold mb-4">Fixtures & Results</h3>
            <div className="space-y-4">
              {groupMatches.map(match => (
                <MatchResult key={match.id} match={match} />
              ))}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}