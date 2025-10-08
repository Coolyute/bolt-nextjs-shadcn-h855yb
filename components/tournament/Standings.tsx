"use client";

import { Team, Match } from "@/types/tournament";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface StandingsProps {
  teams: Team[];
  matches: Match[];
}

export default function Standings({ teams, matches }: StandingsProps) {
  if (teams.length === 0) {
    return (
      <div className="text-center p-8 text-muted-foreground">
        No standings available. Start the tournament first.
      </div>
    );
  }

  // Get unique groups and sort them alphabetically
  const groups = Array.from(new Set(teams.map(team => team.group).filter(Boolean))).sort() as string[];

  const StandingsTable = ({ teams, group }: { teams: Team[]; group: string }) => {
    // Filter matches to only include group stage matches for this group
    const groupMatches = matches.filter(match => match.group === group);
    
    // Calculate standings based on matches
    const groupTeams = teams
      .filter((team) => team.group === group)
      .map(team => {
        // Get all completed matches for this team in this group
        const teamMatches = groupMatches.filter(
          m => (m.homeTeam.id === team.id || m.awayTeam.id === team.id) && m.completed
        );

        let points = 0;
        let played = 0;
        let won = 0;
        let drawn = 0;
        let lost = 0;
        let goalsFor = 0;
        let goalsAgainst = 0;

        teamMatches.forEach(match => {
          if (!match.completed || match.homeScore === undefined || match.awayScore === undefined) {
            return;
          }

          played++;
          const isHome = match.homeTeam.id === team.id;
          const teamScore = isHome ? match.homeScore : match.awayScore;
          const opponentScore = isHome ? match.awayScore : match.homeScore;

          goalsFor += teamScore;
          goalsAgainst += opponentScore;

          if (teamScore > opponentScore) {
            points += 3;
            won++;
          } else if (teamScore === opponentScore) {
            points += 1;
            drawn++;
          } else {
            lost++;
          }
        });

        return {
          team,
          played,
          won,
          drawn,
          lost,
          goalsFor,
          goalsAgainst,
          goalDifference: goalsFor - goalsAgainst,
          points
        };
      })
      .sort((a, b) => {
        // Sort by points first
        if (b.points !== a.points) return b.points - a.points;
        // Then by goal difference
        if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
        // Then by goals scored
        if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
        // Finally alphabetically by team name
        return a.team.name.localeCompare(b.team.name);
      });

    if (groupTeams.length === 0) return null;

    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Group {group}</h3>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Pos</TableHead>
              <TableHead>Team</TableHead>
              <TableHead className="text-center">P</TableHead>
              <TableHead className="text-center">W</TableHead>
              <TableHead className="text-center">D</TableHead>
              <TableHead className="text-center">L</TableHead>
              <TableHead className="text-center">GF</TableHead>
              <TableHead className="text-center">GA</TableHead>
              <TableHead className="text-center">GD</TableHead>
              <TableHead className="text-center">Pts</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {groupTeams.map((standing, index) => (
              <TableRow key={standing.team.id}>
                <TableCell>{index + 1}</TableCell>
                <TableCell className="font-medium">{standing.team.name}</TableCell>
                <TableCell className="text-center">{standing.played}</TableCell>
                <TableCell className="text-center">{standing.won}</TableCell>
                <TableCell className="text-center">{standing.drawn}</TableCell>
                <TableCell className="text-center">{standing.lost}</TableCell>
                <TableCell className="text-center">{standing.goalsFor}</TableCell>
                <TableCell className="text-center">{standing.goalsAgainst}</TableCell>
                <TableCell className="text-center">{standing.goalDifference}</TableCell>
                <TableCell className="text-center font-bold">{standing.points}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {groups.map(group => (
        <StandingsTable key={group} teams={teams} group={group} />
      ))}
    </div>
  );
}