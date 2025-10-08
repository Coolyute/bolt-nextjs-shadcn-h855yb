"use client";

import { Team } from "@/types/tournament";
import { cn } from "@/lib/utils";

interface TeamListProps {
  group: string;
  teams: Team[];
  className?: string;
}

export function TeamList({ group, teams, className }: TeamListProps) {
  return (
    <div className={cn("mb-6", className)}>
      <h4 className="font-medium mb-2">Teams</h4>
      <ul className="space-y-1 team-list">
        {teams.map(team => (
          <li key={team.id} className="text-sm">
            • {team.name}
          </li>
        ))}
      </ul>
    </div>
  );
}