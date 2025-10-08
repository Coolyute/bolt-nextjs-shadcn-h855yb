import { Team, Match } from "@/types/tournament";
import { calculateTeamStats } from "./match";

export function getGroupStandings(teams: Team[], matches: Match[], group: string) {
  return teams
    .filter((team) => team.group === group)
    .map(team => ({
      team,
      ...calculateTeamStats(team, matches.filter(m => m.group === group))
    }))
    .sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
      return b.goalsFor - a.goalsFor;
    });
}

export function getQuarterGroupStandings(teams: Team[], matches: Match[], group: string) {
  return teams.map(team => {
    const teamMatches = matches.filter(
      m => m.group === group && (m.homeTeam.id === team.id || m.awayTeam.id === team.id) && m.completed
    );

    return {
      team,
      ...calculateTeamStats(team, teamMatches)
    };
  }).sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
    return b.goalsFor - a.goalsFor;
  });
}