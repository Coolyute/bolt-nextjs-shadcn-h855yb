"use client";

import { Player } from "@/types/tournament";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { X, Edit2, Check } from "lucide-react";
import { useState } from "react";

interface PlayerListProps {
  players: Player[];
  onAddPlayer: (player: Omit<Player, "id">) => void;
  onRemovePlayer: (id: string) => void;
  onEditPlayer: (id: string, updates: Partial<Omit<Player, "id">>) => void;
}

const positions = [
  "Goalkeeper",
  "Defender",
  "Midfielder",
  "Forward"
];

export default function PlayerList({
  players,
  onAddPlayer,
  onRemovePlayer,
  onEditPlayer
}: PlayerListProps) {
  const [newPlayer, setNewPlayer] = useState({ name: "", number: "", position: "" });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ name: "", number: "", position: "" });

  const handleAddPlayer = () => {
    if (newPlayer.name && newPlayer.number) {
      onAddPlayer({
        name: newPlayer.name,
        number: parseInt(newPlayer.number),
        position: newPlayer.position || undefined
      });
      setNewPlayer({ name: "", number: "", position: "" });
    }
  };

  const handleEditStart = (player: Player) => {
    setEditingId(player.id);
    setEditForm({
      name: player.name,
      number: player.number.toString(),
      position: player.position || ""
    });
  };

  const handleEditSave = (id: string) => {
    if (editForm.name && editForm.number) {
      onEditPlayer(id, {
        name: editForm.name,
        number: parseInt(editForm.number),
        position: editForm.position || undefined
      });
      setEditingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <Input
          placeholder="Player Name"
          value={newPlayer.name}
          onChange={(e) => setNewPlayer({ ...newPlayer, name: e.target.value })}
        />
        <Input
          type="number"
          placeholder="Number"
          value={newPlayer.number}
          onChange={(e) => setNewPlayer({ ...newPlayer, number: e.target.value })}
          className="w-24"
        />
        <Select
          value={newPlayer.position}
          onValueChange={(value) => setNewPlayer({ ...newPlayer, position: value })}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Position" />
          </SelectTrigger>
          <SelectContent>
            {positions.map((pos) => (
              <SelectItem key={pos} value={pos}>
                {pos}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button onClick={handleAddPlayer}>Add Player</Button>
      </div>

      <div className="grid gap-2">
        {players.map((player) => (
          <div
            key={player.id}
            className="flex items-center justify-between p-3 bg-card rounded-lg border"
          >
            {editingId === player.id ? (
              <div className="flex items-center gap-2 flex-1">
                <Input
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="flex-1"
                />
                <Input
                  type="number"
                  value={editForm.number}
                  onChange={(e) => setEditForm({ ...editForm, number: e.target.value })}
                  className="w-24"
                />
                <Select
                  value={editForm.position}
                  onValueChange={(value) => setEditForm({ ...editForm, position: value })}
                >
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Position" />
                  </SelectTrigger>
                  <SelectContent>
                    {positions.map((pos) => (
                      <SelectItem key={pos} value={pos}>
                        {pos}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleEditSave(player.id)}
                >
                  <Check className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-4">
                  <span className="font-medium">#{player.number}</span>
                  <span>{player.name}</span>
                  {player.position && (
                    <span className="text-muted-foreground text-sm">
                      ({player.position})
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEditStart(player)}
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onRemovePlayer(player.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}