import { Match, Team } from "@/types/tournament";

export function calculateTeamStats(team: Team, matches: Match[]) {
  const teamMatches = matches.filter(
    m => (m.homeTeam.id === team.id || m.awayTeam.id === team.id) && m.completed
  );

  let points = 0;
  let played = 0;
  let won = 0;
  let drawn = 0;
  let lost = 0;
  let goalsFor = 0;
  let goalsAgainst = 0;

  teamMatches.forEach(match => {
    played++;
    const isHome = match.homeTeam.id === team.id;
    const teamScore = isHome ? match.homeScore! : match.awayScore!;
    const opponentScore = isHome ? match.awayScore! : match.homeScore!;

    goalsFor += teamScore;
    goalsAgainst += opponentScore;

    if (teamScore > opponentScore) {
      points += 3;
      won++;
    } else if (teamScore === opponentScore) {
      points += 1;
      drawn++;
    } else {
      lost++;
    }
  });

  return {
    played,
    won,
    drawn,
    lost,
    goalsFor,
    goalsAgainst,
    goalDifference: goalsFor - goalsAgainst,
    points
  };
}

export function getMatchWinner(match: Match): Team | null {
  if (!match.completed) return null;

  if (match.homePenalties !== undefined && match.awayPenalties !== undefined) {
    return match.homePenalties > match.awayPenalties ? match.homeTeam : match.awayTeam;
  }

  if (match.homeScore! > match.awayScore!) {
    return match.homeTeam;
  } else if (match.homeScore! < match.awayScore!) {
    return match.awayTeam;
  }

  return null;
}

export function getMatchLoser(match: Match): Team | null {
  if (!match.completed) return null;

  if (match.homePenalties !== undefined && match.awayPenalties !== undefined) {
    return match.homePenalties < match.awayPenalties ? match.homeTeam : match.awayTeam;
  }

  if (match.homeScore! < match.awayScore!) {
    return match.homeTeam;
  } else if (match.homeScore! > match.awayScore!) {
    return match.awayTeam;
  }

  return null;
}