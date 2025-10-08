"use client";

import { Team, Player } from "@/types/tournament";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Search } from "lucide-react";

interface TopScorersProps {
  teams: Team[];
  onUpdateTeamPlayers?: (teamId: string, updates: {
    editPlayer?: { id: string; updates: Partial<Omit<Player, "id">> };
  }) => void;
}

interface ScorerStats extends Player {
  teamName: string;
  teamId: string;
}

export default function TopScorers({ teams, onUpdateTeamPlayers }: TopScorersProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPlayer, setSelectedPlayer] = useState<ScorerStats | null>(null);
  const [goalsToAdd, setGoalsToAdd] = useState("");

  // Get all players with their team names who have scored
  const scorers: ScorerStats[] = teams.flatMap(team => 
    (team.players || [])
      .filter(player => (player.goals || 0) > 0)
      .map(player => ({
        ...player,
        teamName: team.name,
        teamId: team.id,
        goals: player.goals || 0
      }))
  );

  // Filter scorers based on search query
  const filteredScorers = searchQuery
    ? scorers.filter(player =>
        player.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        player.teamName.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : scorers;

  // Sort by goals scored
  const sortedScorers = [...filteredScorers].sort((a, b) => (b.goals || 0) - (a.goals || 0));

  const handleAddGoals = () => {
    if (!onUpdateTeamPlayers || !selectedPlayer || !goalsToAdd) return;

    const currentGoals = selectedPlayer.goals || 0;
    const newGoals = currentGoals + parseInt(goalsToAdd);
    
    onUpdateTeamPlayers(selectedPlayer.teamId, {
      editPlayer: {
        id: selectedPlayer.id,
        updates: { goals: newGoals }
      }
    });

    setSelectedPlayer(null);
    setGoalsToAdd("");
  };

  // Get all players for search/selection
  const allPlayers: ScorerStats[] = teams.flatMap(team => 
    (team.players || []).map(player => ({
      ...player,
      teamName: team.name,
      teamId: team.id,
      goals: player.goals || 0
    }))
  );

  // Filter all players based on search query
  const filteredPlayers = searchQuery
    ? allPlayers.filter(player =>
        player.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        player.teamName.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search player by name or team..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            {selectedPlayer && onUpdateTeamPlayers && (
              <>
                <Input
                  type="number"
                  placeholder="Goals to add"
                  value={goalsToAdd}
                  onChange={(e) => setGoalsToAdd(e.target.value)}
                  className="w-32"
                />
                <Button onClick={handleAddGoals}>Add Goals</Button>
              </>
            )}
          </div>

          {searchQuery && filteredPlayers.length > 0 && !selectedPlayer && (
            <Card className="p-4">
              <h3 className="font-medium mb-2">Search Results</h3>
              <div className="space-y-2">
                {filteredPlayers.map((player) => (
                  <div
                    key={player.id}
                    className="flex items-center justify-between p-2 bg-secondary rounded-md"
                  >
                    <div>
                      <span className="font-medium">{player.name}</span>
                      <span className="text-muted-foreground ml-2">
                        ({player.teamName})
                      </span>
                    </div>
                    {onUpdateTeamPlayers && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedPlayer(player)}
                      >
                        Add Goals
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          )}

          <div>
            <h3 className="text-lg font-semibold mb-4">Top Scorers</h3>
            {sortedScorers.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Pos</TableHead>
                    <TableHead>Player</TableHead>
                    <TableHead>Team</TableHead>
                    <TableHead className="text-center">Goals</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedScorers.map((player, index) => (
                    <TableRow key={player.id}>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell className="font-medium">{player.name}</TableCell>
                      <TableCell>{player.teamName}</TableCell>
                      <TableCell className="text-center font-bold">{player.goals}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center p-8 text-muted-foreground">
                No goals scored yet
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}