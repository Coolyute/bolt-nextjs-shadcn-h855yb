"use client";

import { useState, useEffect } from "react";
import TournamentTabs from "./tournament/TournamentTabs";
import { useTournamentState } from "@/hooks/useTournamentState";
import { useTournamentActions } from "@/hooks/useTournamentActions";
import { Match } from "@/types/tournament";
import { useToast } from "@/components/ui/use-toast";

export default function TournamentOrganizer() {
  const [mounted, setMounted] = useState(false);
  const state = useTournamentState();
  const actions = useTournamentActions(state);
  const { toast } = useToast();

  // Check if all matches in a group are complete
  const areGroupMatchesComplete = (group: string) => {
    const groupMatches = state.matches.filter(m => m.group === group);
    return groupMatches.length > 0 && groupMatches.every(m => m.completed);
  };

  // Generate semi-finals when quarter-final matches are complete
  const generateSemiFinals = () => {
    if (!state.quarterGroups || !Array.isArray(state.quarterFixtures) || state.quarterFixtures.length === 0) return;

    const getGroupStandings = (group: string) => {
      const groupTeams = state.quarterGroups![group === "X" ? "groupX" : "groupY"];
      return groupTeams.map(team => {
        const teamMatches = state.quarterFixtures.filter(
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

    const groupXStandings = getGroupStandings("X");
    const groupYStandings = getGroupStandings("Y");

    const x1 = groupXStandings[0]?.team;
    const x2 = groupXStandings[1]?.team;
    const y1 = groupYStandings[0]?.team;
    const y2 = groupYStandings[1]?.team;

    if (!x1 || !x2 || !y1 || !y2) return;

    const semiFinals: Match[] = [
      {
        id: crypto.randomUUID(),
        homeTeam: x1,
        awayTeam: y2,
        round: "semi",
        completed: false
      },
      {
        id: crypto.randomUUID(),
        homeTeam: y1,
        awayTeam: x2,
        round: "semi",
        completed: false
      }
    ];

    state.setKnockoutMatches(semiFinals);
  };

  // Effect to generate semi-finals when quarter-final matches are complete
  useEffect(() => {
    if (Array.isArray(state.quarterFixtures) && state.quarterFixtures.length > 0) {
      if (state.quarterFixtures.every(m => m.completed)) {
        generateSemiFinals();
      }
    }
  }, [state.quarterFixtures]);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleGenerateFixtures = (group: string) => {
    try {
      actions.generateFixtures(group);
      toast({
        title: "Fixtures generated",
        description: `Successfully generated fixtures for Group ${group}`
      });
    } catch (error) {
      toast({
        title: "Error generating fixtures",
        description: error instanceof Error ? error.message : "Failed to generate fixtures",
        variant: "destructive"
      });
    }
  };

  if (!mounted) {
    return null;
  }

  return (
    <TournamentTabs
      teams={state.teams}
      matches={state.matches}
      knockoutMatches={state.knockoutMatches}
      onRemoveTeam={actions.removeTeam}
      onEditTeam={actions.editTeam}
      onAssignGroups={actions.assignGroups}
      onGenerateFixtures={handleGenerateFixtures}
      onUpdateScore={actions.updateMatchScore}
      onClearData={actions.clearAllData}
      onClearGroups={state.clearGroups}
      onClearFixtures={state.clearFixtures}
      onClearQuarters={state.clearQuarters}
      onExportData={state.exportData}
      onImportData={state.importData}
      onAddMatch={actions.addMatch}
      onRemoveMatch={actions.removeMatch}
      onEditMatch={actions.editMatch}
      newTeamName={state.newTeamName}
      onNameChange={state.setNewTeamName}
      onAddTeam={actions.addTeam}
      onAddMultipleTeams={state.addMultipleTeams}
      groups={state.groups}
      onAddMatch={actions.addMatch}
      onRemoveMatch={actions.removeMatch}
      onEditMatch={actions.editMatch}
      onAddGroup={actions.addGroup}
      onRemoveGroup={actions.removeGroup}
      onMoveTeam={actions.moveTeam}
      hasGeneratedFixtures={state.hasGeneratedFixtures}
      quarterGroups={state.quarterGroups}
      quarterFixtures={state.quarterFixtures}
      setQuarterGroups={state.setQuarterGroups}
      setQuarterFixtures={state.setQuarterFixtures}
      setKnockoutMatches={state.setKnockoutMatches}
      onUpdateTeamPlayers={state.updateTeamPlayers}
    />
  );
}