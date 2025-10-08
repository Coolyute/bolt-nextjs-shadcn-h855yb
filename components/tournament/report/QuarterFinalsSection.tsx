"use client";

import { Team, Match, QuarterGroups } from "@/types/tournament";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TeamList } from "./TeamList";
import { MatchResult } from "./MatchResult";

interface QuarterFinalsSectionProps {
  quarterGroups: QuarterGroups;
  quarterFixtures: Match[];
}

export function QuarterFinalsSection({ 
  quarterGroups, 
  quarterFixtures 
}: QuarterFinalsSectionProps) {
  const getGroupStandings = (group: string) => {
    const groupTeams = quarterGroups[group === "X" ? "groupX" : "groupY"];
    return groupTeams.map(team => {
      const teamMatches = quarterFixtures.filter(
        m => m.group === group && (m.homeTeam.id === team.id || m.awayTeam.id === team.id) && m.completed
      );

      let points = 0;
      let goalsFor = 0;
      let goalsAgainst = 0;

      teamMatches.forEach(match => {
        const isHome = match.homeTeam.id === team.id;
        const teamScore = isHome ? match.homeScore! : match.awayScore!;
        const opponentScore = isHome ? match.awayScore! : match.homeScore!;

        goalsFor += teamScore;
        goalsAgainst += opponentScore;

        if (teamScore > opponentScore) points += 3;
        else if (teamScore === opponentScore) points += 1;
      });

      return {
        team,
        points,
        goalsFor,
        goalsAgainst,
        goalDifference: goalsFor - goalsAgainst
      };
    }).sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
      return b.goalsFor - a.goalsFor;
    });
  };

  return (
    <div className="space-y-8">
      {["X", "Y"].map(group => (
        <div key={group} className="print-page">
          <Card className="p-6">
            <h2 className="text-2xl font-semibold mb-6">Quarter Final Group {group}</h2>
            
            <div className="space-y-8">
              <TeamList 
                group={group} 
                teams={quarterGroups[group === "X" ? "groupX" : "groupY"]} 
              />
              
              <Separator />

              <div>
                <h3 className="text-lg font-semibold mb-4">Standings</h3>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Pos</TableHead>
                      <TableHead>Team</TableHead>
                      <TableHead className="text-center">GF</TableHead>
                      <TableHead className="text-center">GA</TableHead>
                      <TableHead className="text-center">GD</TableHead>
                      <TableHead className="text-center">Pts</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {getGroupStandings(group).map((standing, index) => (
                      <TableRow key={standing.team.id}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell className="font-medium">{standing.team.name}</TableCell>
                        <TableCell className="text-center">{standing.goalsFor}</TableCell>
                        <TableCell className="text-center">{standing.goalsAgainst}</TableCell>
                        <TableCell className="text-center">{standing.goalDifference}</TableCell>
                        <TableCell className="text-center font-bold">{standing.points}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <Separator />

              <div>
                <h3 className="text-lg font-semibold mb-4">Fixtures & Results</h3>
                <div className="space-y-4">
                  {quarterFixtures
                    .filter(match => match.group === group)
                    .map(match => (
                      <MatchResult key={match.id} match={match} />
                    ))}
                </div>
              </div>
            </div>
          </Card>
        </div>
      ))}
    </div>
  );
}