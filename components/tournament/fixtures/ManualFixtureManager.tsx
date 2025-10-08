"use client";

import { useState } from "react";
import { Team, Match } from "@/types/tournament";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Edit2, AlertTriangle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import MatchCard from "../match/MatchCard";

interface ManualFixtureManagerProps {
  teams: Team[];
  matches: Match[];
  group: string;
  onAddMatch: (homeTeam: Team, awayTeam: Team, group: string) => void;
  onRemoveMatch: (matchId: string) => void;
  onEditMatch: (matchId: string, homeTeam: Team, awayTeam: Team) => void;
  onUpdateScore: (matchId: string, homeScore: number, awayScore: number) => void;
}

export default function ManualFixtureManager({
  teams,
  matches,
  group,
  onAddMatch,
  onRemoveMatch,
  onEditMatch,
  onUpdateScore
}: ManualFixtureManagerProps) {
  const [selectedHomeTeam, setSelectedHomeTeam] = useState<string>("");
  const [selectedAwayTeam, setSelectedAwayTeam] = useState<string>("");
  const [editingMatch, setEditingMatch] = useState<string | null>(null);
  const [editHomeTeam, setEditHomeTeam] = useState<string>("");
  const [editAwayTeam, setEditAwayTeam] = useState<string>("");

  const groupTeams = teams.filter(team => team.group === group);
  const groupMatches = matches.filter(match => match.group === group);

  // Calculate match balance
  const getTeamMatchCount = (teamId: string) => {
    return groupMatches.filter(match => 
      match.homeTeam.id === teamId || match.awayTeam.id === teamId
    ).length;
  };

  const matchCounts = groupTeams.map(team => ({
    team,
    count: getTeamMatchCount(team.id)
  }));

  const minMatches = Math.min(...matchCounts.map(mc => mc.count));
  const maxMatches = Math.max(...matchCounts.map(mc => mc.count));
  const isBalanced = maxMatches - minMatches <= 1;

  const handleAddMatch = () => {
    if (!selectedHomeTeam || !selectedAwayTeam || selectedHomeTeam === selectedAwayTeam) {
      return;
    }

    const homeTeam = groupTeams.find(t => t.id === selectedHomeTeam);
    const awayTeam = groupTeams.find(t => t.id === selectedAwayTeam);

    if (homeTeam && awayTeam) {
      // Check if teams have already played each other
      const existingMatch = groupMatches.find(match =>
        (match.homeTeam.id === homeTeam.id && match.awayTeam.id === awayTeam.id) ||
        (match.homeTeam.id === awayTeam.id && match.awayTeam.id === homeTeam.id)
      );

      if (existingMatch) {
        alert("These teams have already played each other!");
        return;
      }

      onAddMatch(homeTeam, awayTeam, group);
      setSelectedHomeTeam("");
      setSelectedAwayTeam("");
    }
  };

  const handleStartEdit = (match: Match) => {
    setEditingMatch(match.id);
    setEditHomeTeam(match.homeTeam.id);
    setEditAwayTeam(match.awayTeam.id);
  };

  const handleSaveEdit = () => {
    if (!editingMatch || !editHomeTeam || !editAwayTeam || editHomeTeam === editAwayTeam) {
      return;
    }

    const homeTeam = groupTeams.find(t => t.id === editHomeTeam);
    const awayTeam = groupTeams.find(t => t.id === editAwayTeam);

    if (homeTeam && awayTeam) {
      onEditMatch(editingMatch, homeTeam, awayTeam);
      setEditingMatch(null);
      setEditHomeTeam("");
      setEditAwayTeam("");
    }
  };

  const handleCancelEdit = () => {
    setEditingMatch(null);
    setEditHomeTeam("");
    setEditAwayTeam("");
  };

  return (
    <div className="space-y-6">
      {/* Balance Warning */}
      {!isBalanced && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>Schedule Imbalance Detected:</strong> Some teams have {maxMatches} matches while others have {minMatches}.
            Consider adding or removing matches to balance the schedule.
          </AlertDescription>
        </Alert>
      )}

      {/* Team Match Counts */}
      <Card className="p-4">
        <h4 className="font-medium mb-3">Match Count per Team</h4>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {matchCounts.map(({ team, count }) => (
            <div 
              key={team.id} 
              className={`flex justify-between items-center p-2 rounded text-sm ${
                count === minMatches ? 'bg-green-100 dark:bg-green-900' :
                count === maxMatches ? 'bg-red-100 dark:bg-red-900' :
                'bg-gray-100 dark:bg-gray-800'
              }`}
            >
              <span className="truncate">{team.name}</span>
              <span className="font-bold ml-2">{count}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Add New Match */}
      <Card className="p-4">
        <h4 className="font-medium mb-3">Add New Match</h4>
        <div className="flex gap-3 items-end">
          <div className="flex-1">
            <label className="text-sm font-medium mb-1 block">Home Team</label>
            <Select value={selectedHomeTeam} onValueChange={setSelectedHomeTeam}>
              <SelectTrigger>
                <SelectValue placeholder="Select home team" />
              </SelectTrigger>
              <SelectContent>
                {groupTeams.map(team => (
                  <SelectItem key={team.id} value={team.id}>
                    {team.name} ({getTeamMatchCount(team.id)} matches)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="text-center text-muted-foreground">vs</div>
          
          <div className="flex-1">
            <label className="text-sm font-medium mb-1 block">Away Team</label>
            <Select value={selectedAwayTeam} onValueChange={setSelectedAwayTeam}>
              <SelectTrigger>
                <SelectValue placeholder="Select away team" />
              </SelectTrigger>
              <SelectContent>
                {groupTeams
                  .filter(team => team.id !== selectedHomeTeam)
                  .map(team => (
                    <SelectItem key={team.id} value={team.id}>
                      {team.name} ({getTeamMatchCount(team.id)} matches)
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
          
          <Button 
            onClick={handleAddMatch}
            disabled={!selectedHomeTeam || !selectedAwayTeam || selectedHomeTeam === selectedAwayTeam}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Match
          </Button>
        </div>
      </Card>

      {/* Matches List */}
      <div className="space-y-4">
        <h4 className="font-medium">Group {group} Fixtures</h4>
        {groupMatches.length === 0 ? (
          <Card className="p-6 text-center text-muted-foreground">
            No matches added yet. Use the form above to add matches manually.
          </Card>
        ) : (
          <div className="space-y-3">
            {groupMatches.map((match, index) => (
              <Card key={match.id} className="p-4">
                {editingMatch === match.id ? (
                  <div className="space-y-4">
                    <h5 className="font-medium">Edit Match {index + 1}</h5>
                    <div className="flex gap-3 items-center">
                      <Select value={editHomeTeam} onValueChange={setEditHomeTeam}>
                        <SelectTrigger className="flex-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {groupTeams.map(team => (
                            <SelectItem key={team.id} value={team.id}>
                              {team.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      
                      <span className="text-muted-foreground">vs</span>
                      
                      <Select value={editAwayTeam} onValueChange={setEditAwayTeam}>
                        <SelectTrigger className="flex-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {groupTeams
                            .filter(team => team.id !== editHomeTeam)
                            .map(team => (
                              <SelectItem key={team.id} value={team.id}>
                                {team.name}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                      
                      <Button onClick={handleSaveEdit} size="sm">
                        Save
                      </Button>
                      <Button onClick={handleCancelEdit} variant="outline" size="sm">
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      <span className="text-sm text-muted-foreground">Match {index + 1}:</span>
                      <span className="font-medium">{match.homeTeam.name}</span>
                      <span className="text-muted-foreground">vs</span>
                      <span className="font-medium">{match.awayTeam.name}</span>
                      {match.completed && (
                        <span className="text-sm bg-green-100 dark:bg-green-900 px-2 py-1 rounded">
                          {match.homeScore} - {match.awayScore}
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleStartEdit(match)}
                        disabled={match.completed}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onRemoveMatch(match.id)}
                        disabled={match.completed}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
                
                {!editingMatch && !match.completed && (
                  <div className="mt-4">
                    <MatchCard
                      match={match}
                      onUpdateScore={onUpdateScore}
                    />
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}