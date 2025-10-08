"use client";

import { Team } from "@/types/tournament";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface GroupStageProps {
  teams: Team[];
  onAssignGroups: () => void;
  groups: string[];
  onAddGroup: () => void;
  onRemoveGroup: (group: string) => void;
  onMoveTeam: (teamId: string, toGroup: string | undefined) => void;
}

export default function GroupStage({ 
  teams, 
  onAssignGroups, 
  groups,
  onAddGroup,
  onRemoveGroup,
  onMoveTeam,
}: GroupStageProps) {
  if (teams.length === 0) {
    return (
      <div className="text-center p-8 text-muted-foreground">
        Add teams first to create groups.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-4">
        <Button
          onClick={onAssignGroups}
          className="flex-1 sm:flex-none"
          size="lg"
        >
          Randomly Assign Teams
        </Button>
        
        <Button
          onClick={onAddGroup}
          variant="outline"
          className="flex-1 sm:flex-none"
          size="lg"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Group
        </Button>
      </div>

      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
        {groups.map((group) => {
          const groupTeams = teams.filter((team) => team.group === group);
          
          return (
            <Card key={group} className="p-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Group {group}</h3>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      className="text-muted-foreground hover:text-destructive"
                    >
                      Remove Group
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Remove Group {group}?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will unassign all teams from this group. You can reassign them later.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => onRemoveGroup(group)}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Remove Group
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
              
              {groupTeams.length > 0 ? (
                <div className="space-y-2">
                  {groupTeams.map((team) => (
                    <div
                      key={team.id}
                      className="flex items-center justify-between p-2 bg-secondary rounded-md"
                    >
                      <span>{team.name}</span>
                      <Select 
                        onValueChange={(newGroup) => 
                          onMoveTeam(
                            team.id, 
                            newGroup === "unassign" ? undefined : newGroup
                          )
                        }
                      >
                        <SelectTrigger className="w-[140px]">
                          <SelectValue placeholder="Move to..." />
                        </SelectTrigger>
                        <SelectContent>
                          {groups.filter(g => g !== group).map((g) => (
                            <SelectItem key={g} value={g}>
                              Group {g}
                            </SelectItem>
                          ))}
                          <SelectItem value="unassign">Remove from group</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center">No teams assigned</p>
              )}
            </Card>
          );
        })}

        {/* Unassigned Teams */}
        <Card className="p-4">
          <h3 className="text-lg font-semibold mb-4">Unassigned Teams</h3>
          {teams.filter(team => !team.group).length > 0 ? (
            <div className="space-y-2">
              {teams
                .filter(team => !team.group)
                .map((team) => (
                  <div
                    key={team.id}
                    className="flex items-center justify-between p-2 bg-secondary rounded-md"
                  >
                    <span>{team.name}</span>
                    <Select 
                      onValueChange={(group) => onMoveTeam(team.id, group)}
                    >
                      <SelectTrigger className="w-[140px]">
                        <SelectValue placeholder="Assign to..." />
                      </SelectTrigger>
                      <SelectContent>
                        {groups.map((group) => (
                          <SelectItem key={group} value={group}>
                            Group {group}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center">No unassigned teams</p>
          )}
        </Card>
      </div>
    </div>
  );
}