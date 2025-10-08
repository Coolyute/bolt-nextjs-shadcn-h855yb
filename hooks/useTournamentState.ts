"use client";

import { useState } from "react";
import { Team, Match, QuarterGroups, Player } from "@/types/tournament";
import { useLocalStorage } from "./useLocalStorage";

export function useTournamentState() {
  const [teams, setTeams] = useLocalStorage<Team[]>("tournament_teams", []);
  const [matches, setMatches] = useLocalStorage<Match[]>("tournament_matches", []);
  const [knockoutMatches, setKnockoutMatches] = useLocalStorage<Match[]>("tournament_knockout", []);
  const [quarterGroups, setQuarterGroups] = useLocalStorage<QuarterGroups | null>("tournament_quarter_groups", null);
  const [quarterFixtures, setQuarterFixtures] = useLocalStorage<Match[]>("tournament_quarter_fixtures", []);
  const [newTeamName, setNewTeamName] = useState("");
  const [groups, setGroups] = useLocalStorage<string[]>("tournament_groups", ["A", "B"]);
  const [hasGeneratedFixtures, setHasGeneratedFixtures] = useLocalStorage<boolean>("has_generated_fixtures", false);

  const addMultipleTeams = (teamNames: string[]) => {
    const newTeams: Team[] = teamNames.map(name => ({
      id: crypto.randomUUID(),
      name: name.trim(),
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      points: 0,
      players: []
    }));

    setTeams([...teams, ...newTeams]);
  };

  const updateTeamPlayers = (teamId: string, updates: {
    addPlayer?: Omit<Player, "id">;
    removePlayerId?: string;
    editPlayer?: { id: string; updates: Partial<Omit<Player, "id">> };
  }) => {
    setTeams(prevTeams => prevTeams.map(team => {
      if (team.id !== teamId) return team;

      const currentPlayers = team.players || [];
      let updatedPlayers = [...currentPlayers];

      if (updates.addPlayer) {
        updatedPlayers.push({
          id: crypto.randomUUID(),
          ...updates.addPlayer
        });
      }

      if (updates.removePlayerId) {
        updatedPlayers = updatedPlayers.filter(p => p.id !== updates.removePlayerId);
      }

      if (updates.editPlayer) {
        updatedPlayers = updatedPlayers.map(p =>
          p.id === updates.editPlayer!.id
            ? { ...p, ...updates.editPlayer!.updates }
            : p
        );
      }

      return {
        ...team,
        players: updatedPlayers
      };
    }));
  };

  const exportData = () => {
    const data = {
      teams,
      matches,
      knockoutMatches,
      quarterGroups,
      quarterFixtures,
      groups,
      hasGeneratedFixtures,
      lastUpdated: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tournament-backup.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        setTeams(data.teams || []);
        setMatches(data.matches || []);
        setKnockoutMatches(data.knockoutMatches || []);
        setQuarterGroups(data.quarterGroups || null);
        setQuarterFixtures(data.quarterFixtures || []);
        setGroups(data.groups || ["A", "B"]);
        setHasGeneratedFixtures(data.hasGeneratedFixtures || false);
      } catch (error) {
        console.error('Error importing data:', error);
      }
    };
    reader.readAsText(file);
  };

  const clearGroups = () => {
    setTeams(teams.map(team => ({ ...team, group: undefined })));
    setMatches([]);
    setKnockoutMatches([]);
    setQuarterGroups(null);
    setQuarterFixtures([]);
    setGroups(["A", "B"]);
    setHasGeneratedFixtures(false);
  };

  const clearFixtures = () => {
    setTeams(teams.map(team => ({
      ...team,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      points: 0,
    })));
    
    setMatches([]);
    setKnockoutMatches([]);
    setQuarterGroups(null);
    setQuarterFixtures([]);
    setHasGeneratedFixtures(false);
  };

  const clearQuarters = () => {
    setQuarterGroups(null);
    setQuarterFixtures([]);
    setKnockoutMatches([]);
  };

  const clearKnockout = () => {
    setKnockoutMatches([]);
  };

  return {
    teams,
    setTeams,
    matches,
    setMatches,
    knockoutMatches,
    setKnockoutMatches,
    quarterGroups,
    setQuarterGroups,
    quarterFixtures,
    setQuarterFixtures,
    newTeamName,
    setNewTeamName,
    groups,
    setGroups,
    hasGeneratedFixtures,
    setHasGeneratedFixtures,
    exportData,
    importData,
    addMultipleTeams,
    updateTeamPlayers,
    clearGroups,
    clearFixtures,
    clearQuarters,
    clearKnockout
  };
}