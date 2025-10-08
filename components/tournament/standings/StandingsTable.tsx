"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface StandingsRow {
  team: {
    id: string;
    name: string;
  };
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
}

interface StandingsTableProps {
  standings: StandingsRow[];
  title?: string;
  showFullStats?: boolean;
}

export default function StandingsTable({ 
  standings,
  title,
  showFullStats = true
}: StandingsTableProps) {
  return (
    <div className="space-y-4">
      {title && <h3 className="text-lg font-semibold">{title}</h3>}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Pos</TableHead>
            <TableHead>Team</TableHead>
            <TableHead className="text-center">P</TableHead>
            {showFullStats && (
              <>
                <TableHead className="text-center">W</TableHead>
                <TableHead className="text-center">D</TableHead>
                <TableHead className="text-center">L</TableHead>
              </>
            )}
            <TableHead className="text-center">GF</TableHead>
            <TableHead className="text-center">GA</TableHead>
            <TableHead className="text-center">GD</TableHead>
            <TableHead className="text-center">Pts</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {standings.map((standing, index) => (
            <TableRow key={standing.team.id}>
              <TableCell>{index + 1}</TableCell>
              <TableCell className="font-medium">{standing.team.name}</TableCell>
              <TableCell className="text-center">{standing.played}</TableCell>
              {showFullStats && (
                <>
                  <TableCell className="text-center">{standing.won}</TableCell>
                  <TableCell className="text-center">{standing.drawn}</TableCell>
                  <TableCell className="text-center">{standing.lost}</TableCell>
                </>
              )}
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
}