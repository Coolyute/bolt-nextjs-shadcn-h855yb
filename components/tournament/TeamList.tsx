"use client";

import { Team, Player } from "@/types/tournament";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, Edit2, Check, Users } from "lucide-react";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import PlayerList from "./PlayerList";

interface TeamListProps {
  teams: Team[];
  onRemoveTeam: (id: string) => void;
  onEditTeam: (id: string, newName: string) => void;
  onUpdateTeamPlayers: (teamId: string, updates: {
    addPlayer?: Omit<Player, "id">;
    removePlayerId?: string;
    editPlayer?: { id: string; updates: Partial<Omit<Player, "id">> };
  }) => void;
}

export default function TeamList({ 
  teams, 
  onRemoveTeam, 
  onEditTeam,
  onUpdateTeamPlayers
}: TeamListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  const handleEditStart = (team: Team) => {
    setEditingId(team.id);
    setEditName(team.name);
  };

  const handleEditSave = (id: string) => {
    if (editName.trim()) {
      onEditTeam(id, editName.trim());
      setEditingId(null);
      setEditName("");
    }
  };

  // Sort teams alphabetically by name
  const sortedTeams = [...teams].sort((a, b) => a.name.localeCompare(b.name));

  if (teams.length === 0) {
    return (
      <div className="text-center p-8 text-muted-foreground">
        No teams added yet. Add teams to start organizing the tournament.
      </div>
    );
  }

  return (
    <div className="grid gap-2">
      {sortedTeams.map((team) => (
        <div
          key={team.id}
          className="flex items-center justify-between p-3 bg-card rounded-lg border"
        >
          {editingId === team.id ? (
            <div className="flex items-center gap-2 flex-1">
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleEditSave(team.id)}
                className="flex-1"
                autoFocus
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleEditSave(team.id)}
              >
                <Check className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-4">
                <span className="font-medium">{team.name}</span>
                <span className="text-muted-foreground text-sm">
                  ({(team.players || []).length} players)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                    >
                      <Users className="h-4 w-4" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-3xl">
                    <DialogHeader>
                      <DialogTitle>Manage Players - {team.name}</DialogTitle>
                      <DialogDescription>
                        Add, edit, or remove players from the team.
                      </DialogDescription>
                    </DialogHeader>
                    <PlayerList
                      players={team.players || []}
                      onAddPlayer={(player) => 
                        onUpdateTeamPlayers(team.id, { addPlayer: player })
                      }
                      onRemovePlayer={(playerId) => 
                        onUpdateTeamPlayers(team.id, { removePlayerId: playerId })
                      }
                      onEditPlayer={(playerId, updates) => 
                        onUpdateTeamPlayers(team.id, { 
                          editPlayer: { id: playerId, updates } 
                        })
                      }
                    />
                  </DialogContent>
                </Dialog>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleEditStart(team)}
                >
                  <Edit2 className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onRemoveTeam(team.id)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
}