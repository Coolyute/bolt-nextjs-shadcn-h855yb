"use client";

import { Team, Match } from "@/types/tournament";
import { generateFixtures } from "@/lib/fixtures";
import { validateTeamsConfiguration } from "@/lib/fixtures/validation";
import { useToast } from "@/components/ui/use-toast";

export function useTournamentActions({
  teams,
  setTeams,
  matches,
  setMatches,
  knockoutMatches,
  setKnockoutMatches,
  newTeamName,
  setNewTeamName,
  groups,
  setGroups,
  hasGeneratedFixtures,
  setHasGeneratedFixtures,
  quarterGroups,
  quarterFixtures,
  setQuarterGroups,
  setQuarterFixtures,
}: ReturnType<typeof import("./useTournamentState").useTournamentState>) {
  const { toast } = useToast();
  
  const addTeam = () => {
    if (!newTeamName.trim()) return;
    
    const newTeam: Team = {
      id: crypto.randomUUID(),
      name: newTeamName.trim(),
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      points: 0,
      players: []
    };

    setTeams([...teams, newTeam]);
    setNewTeamName("");
  };

  const removeTeam = (id: string) => {
    setTeams(teams.filter((team) => team.id !== id));
    setMatches(matches.filter(
      (match) => match.homeTeam.id !== id && match.awayTeam.id !== id
    ));
  };

  const editTeam = (id: string, newName: string) => {
    const updatedTeams = teams.map((team) =>
      team.id === id ? { ...team, name: newName } : team
    );
    setTeams(updatedTeams);

    // Update team names in matches
    const updatedMatches = matches.map(match => ({
      ...match,
      homeTeam: match.homeTeam.id === id ? { ...match.homeTeam, name: newName } : match.homeTeam,
      awayTeam: match.awayTeam.id === id ? { ...match.awayTeam, name: newName } : match.awayTeam
    }));
    setMatches(updatedMatches);

    // Update team names in knockout matches
    const updatedKnockoutMatches = knockoutMatches.map(match => ({
      ...match,
      homeTeam: match.homeTeam.id === id ? { ...match.homeTeam, name: newName } : match.homeTeam,
      awayTeam: match.awayTeam.id === id ? { ...match.awayTeam, name: newName } : match.awayTeam
    }));
    setKnockoutMatches(updatedKnockoutMatches);

    // Update team names in quarter-final matches
    if (quarterFixtures.length > 0) {
      const updatedQuarterFixtures = quarterFixtures.map(match => ({
        ...match,
        homeTeam: match.homeTeam.id === id ? { ...match.homeTeam, name: newName } : match.homeTeam,
        awayTeam: match.awayTeam.id === id ? { ...match.awayTeam, name: newName } : match.awayTeam
      }));
      setQuarterFixtures(updatedQuarterFixtures);
    }
  };

  const addGroup = () => {
    const existingGroups = new Set(groups);
    let newGroup = 'A';
    while (existingGroups.has(newGroup)) {
      newGroup = String.fromCharCode(newGroup.charCodeAt(0) + 1);
    }
    setGroups([...groups, newGroup]);
  };

  const removeGroup = (group: string) => {
    setTeams(teams.map(team => 
      team.group === group ? { ...team, group: undefined } : team
    ));
    setMatches(matches.filter(match => match.group !== group));
    setGroups(groups.filter(g => g !== group));
    setHasGeneratedFixtures(false);
  };

  const moveTeam = (teamId: string, toGroup: string | undefined) => {
    setTeams(teams.map(team => {
      if (team.id === teamId) {
        return {
          ...team,
          group: toGroup === "unassign" ? undefined : toGroup
        };
      }
      return team;
    }));
    setMatches([]);
    setKnockoutMatches([]);
    setQuarterGroups(null);
    setQuarterFixtures([]);
    setHasGeneratedFixtures(false);
  };

  const generateFixturesForGroup = (group: string) => {
    try {
      // Get teams for this group
      const groupTeams = teams.filter((team) => team.group === group);
      
      // Validate team configuration
      const validation = validateTeamsConfiguration(groupTeams);
      if (!validation.isValid) {
        throw new Error(validation.message);
      }

      // Remove existing fixtures for this group
      const otherGroupMatches = matches.filter(m => m.group !== group);
      
      // If we're clearing fixtures, just update with other group matches
      const existingFixtures = matches.some(match => match.group === group);
      if (existingFixtures) {
        setMatches(otherGroupMatches);
        return;
      }

      // Generate new fixtures
      const result = generateFixtures(groupTeams, group);
      
      if (!result.success) {
        throw new Error(result.message || `Failed to generate fixtures for Group ${group}`);
      }

      // Add new fixtures
      setMatches([...otherGroupMatches, ...result.fixtures]);
      setHasGeneratedFixtures(true);
    } catch (error) {
      // Re-throw the error to be handled by the UI component
      throw error;
    }
  };

  const assignGroups = () => {
    const unassignedTeams = teams.filter(team => !team.group);
    const shuffledTeams = [...unassignedTeams].sort(() => Math.random() - 0.5);
    
    const teamsPerGroup = Math.ceil(shuffledTeams.length / groups.length);
    
    const newTeams = teams.map(team => {
      if (team.group) return team;
      
      const teamIndex = shuffledTeams.findIndex(t => t.id === team.id);
      if (teamIndex === -1) return team;
      
      const groupIndex = Math.floor(teamIndex / teamsPerGroup);
      return {
        ...team,
        group: groups[groupIndex] || undefined
      };
    });

    setTeams(newTeams);
  };

  const updateMatchScore = (
    matchId: string, 
    homeScore: number, 
    awayScore: number,
    homePenalties?: number,
    awayPenalties?: number
  ) => {
    const match = [...matches, ...knockoutMatches, ...quarterFixtures].find((m) => m.id === matchId);
    if (!match) return;

    const updateTeamStats = (
      team: Team, 
      goalsFor: number, 
      goalsAgainst: number, 
      isEdit: boolean,
      oldGoalsFor?: number,
      oldGoalsAgainst?: number
    ) => {
      if (isEdit && oldGoalsFor !== undefined && oldGoalsAgainst !== undefined) {
        team = {
          ...team,
          played: team.played - 1,
          won: team.won - (oldGoalsFor > oldGoalsAgainst ? 1 : 0),
          drawn: team.drawn - (oldGoalsFor === oldGoalsAgainst ? 1 : 0),
          lost: team.lost - (oldGoalsFor < oldGoalsAgainst ? 1 : 0),
          goalsFor: team.goalsFor - oldGoalsFor,
          goalsAgainst: team.goalsAgainst - oldGoalsAgainst,
          points: team.points - (
            (oldGoalsFor > oldGoalsAgainst ? 3 : 0) +
            (oldGoalsFor === oldGoalsAgainst ? 1 : 0)
          ),
        };
      }

      const won = goalsFor > goalsAgainst ? 1 : 0;
      const drawn = goalsFor === goalsAgainst ? 1 : 0;
      const lost = goalsFor < goalsAgainst ? 1 : 0;
      
      return {
        ...team,
        played: team.played + 1,
        won: team.won + won,
        drawn: team.drawn + drawn,
        lost: team.lost + lost,
        goalsFor: team.goalsFor + goalsFor,
        goalsAgainst: team.goalsAgainst + goalsAgainst,
        points: team.points + (won * 3 + drawn),
      };
    };

    if (!match.round) {
      const isEdit = match.completed;
      const updatedTeams = teams.map((team) => {
        if (team.id === match.homeTeam.id) {
          return updateTeamStats(
            team, 
            homeScore, 
            awayScore, 
            isEdit,
            match.homeScore,
            match.awayScore
          );
        }
        if (team.id === match.awayTeam.id) {
          return updateTeamStats(
            team, 
            awayScore, 
            homeScore, 
            isEdit,
            match.awayScore,
            match.homeScore
          );
        }
        return team;
      });

      setTeams(updatedTeams);
      setMatches(matches.map((m) =>
        m.id === matchId
          ? { ...m, homeScore, awayScore, completed: true }
          : m
      ));
    } else if (match.group === "X" || match.group === "Y") {
      setQuarterFixtures(prevFixtures => 
        prevFixtures.map(m => 
          m.id === matchId
            ? { ...m, homeScore, awayScore, completed: true }
            : m
        )
      );
    } else {
      const updatedMatch = {
        ...match,
        homeScore,
        awayScore,
        homePenalties,
        awayPenalties,
        completed: true
      };

      setKnockoutMatches(prevMatches => {
        const newMatches = prevMatches.map(m => 
          m.id === matchId ? updatedMatch : m
        );
        return newMatches;
      });
    }
  };

  const clearAllData = () => {
    setTeams([]);
    setMatches([]);
    setKnockoutMatches([]);
    setNewTeamName("");
    setGroups(["A", "B"]);
    setHasGeneratedFixtures(false);
    setQuarterGroups(null);
    setQuarterFixtures([]);
  };
  const addMatch = (homeTeam: Team, awayTeam: Team, group: string) => {
    const newMatch: Match = {
      id: crypto.randomUUID(),
      homeTeam,
      awayTeam,
      group,
      completed: false
    };
    setMatches([...matches, newMatch]);
  };

  const removeMatch = (matchId: string) => {
    setMatches(matches.filter(match => match.id !== matchId));
  };

  const editMatch = (matchId: string, homeTeam: Team, awayTeam: Team) => {
    setMatches(matches.map(match => 
      match.id === matchId 
        ? { ...match, homeTeam, awayTeam, completed: false, homeScore: undefined, awayScore: undefined }
        : match
    ));
  };

  return {
    addTeam,
    removeTeam,
    editTeam,
    assignGroups,
    generateFixtures: generateFixturesForGroup,
    updateMatchScore,
    clearAllData,
    addGroup,
    removeGroup,
    moveTeam,
    addMatch,
    removeMatch,
    editMatch,
  };
}