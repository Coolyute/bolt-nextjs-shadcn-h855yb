"use client";

import { useState, useEffect } from "react";
import { Team, Match, QuarterGroups } from "@/types/tournament";
import { Alert, AlertDescription } from "@/components/ui/alert";
import MatchList from "./match/MatchList";
import KnockoutStandings from "./standings/KnockoutStandings";
import SaveMatchesToggle from "./match/SaveMatchesToggle";
import { useLocalStorage } from "@/hooks/useLocalStorage";

interface TeamStanding {
  team: Team;
  points: number;
  goalDifference: number;
  goalsFor: number;
}
interface KnockoutStageProps {
  matches: Match[];
  onUpdateScore: (matchId: string, homeScore: number, awayScore: number, homePenalties?: number, awayPenalties?: number) => void;
  quarterGroups: QuarterGroups | null;
  quarterFixtures: Match[];
  setKnockoutMatches: (matches: Match[]) => void;
  groupStageMatches: Match[];
}

export default function KnockoutStage({ 
  matches, 
  onUpdateScore,
  quarterGroups,
  quarterFixtures,
  setKnockoutMatches,
  groupStageMatches
}: KnockoutStageProps) {
  const [autoSave, setAutoSave] = useLocalStorage("knockout_autosave", true);
  const [savedMatches, setSavedMatches] = useLocalStorage<Match[]>("knockout_matches", []);
  const [lastQuarterUpdate, setLastQuarterUpdate] = useLocalStorage<string>("last_quarter_update", "");

  // Generate semi-finals when quarter-finals are complete
  useEffect(() => {
    if (quarterFixtures.length > 0 && quarterFixtures.every(m => m.completed)) {
      const currentUpdate = JSON.stringify(quarterFixtures.map(m => ({ id: m.id, homeScore: m.homeScore, awayScore: m.awayScore })));
      
      // Only generate if quarter-finals have changed
      if (currentUpdate !== lastQuarterUpdate) {
        const getGroupStandings = (group: string) => {
          const groupTeams = quarterGroups![group === "X" ? "groupX" : "groupY"];
          return groupTeams.map(team => {
            const teamMatches = quarterFixtures.filter(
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

        if (x1 && x2 && y1 && y2) {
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

          setKnockoutMatches(semiFinals);
          setLastQuarterUpdate(currentUpdate);
          if (autoSave) {
            setSavedMatches(semiFinals);
          }
        }
      }
    }
  }, [quarterFixtures, quarterGroups, lastQuarterUpdate, setKnockoutMatches, autoSave, setSavedMatches]);

  // Load saved matches only if no quarter-finals exist
  useEffect(() => {
    if (savedMatches.length > 0 && quarterFixtures.length === 0) {
      setKnockoutMatches(savedMatches);
    }
  }, [savedMatches, quarterFixtures.length, setKnockoutMatches]);

  const handleUpdateScore = (
    matchId: string,
    homeScore: number,
    awayScore: number,
    homePenalties?: number,
    awayPenalties?: number
  ) => {
    onUpdateScore(matchId, homeScore, awayScore, homePenalties, awayPenalties);
    
    if (autoSave) {
      const updatedMatches = matches.map(match => {
        if (match.id === matchId) {
          return {
            ...match,
            homeScore,
            awayScore,
            homePenalties,
            awayPenalties,
            completed: true
          };
        }
        return match;
      });
      setSavedMatches(updatedMatches);
    }
  };

  const generateFinalMatches = () => {
    const completedSemis = matches.filter(m => m.round === "semi" && m.completed);
    if (completedSemis.length !== 2) return;

    const winners: Team[] = [];
    const losers: Team[] = [];

    completedSemis.forEach(match => {
      if (match.homePenalties !== undefined && match.awayPenalties !== undefined) {
        if (match.homePenalties > match.awayPenalties) {
          winners.push(match.homeTeam);
          losers.push(match.awayTeam);
        } else {
          winners.push(match.awayTeam);
          losers.push(match.homeTeam);
        }
      } else if (match.homeScore! > match.awayScore!) {
        winners.push(match.homeTeam);
        losers.push(match.awayTeam);
      } else {
        winners.push(match.awayTeam);
        losers.push(match.homeTeam);
      }
    });

    const finalMatch: Match = {
      id: crypto.randomUUID(),
      homeTeam: winners[0],
      awayTeam: winners[1],
      round: "final",
      completed: false
    };

    const thirdPlaceMatch: Match = {
      id: crypto.randomUUID(),
      homeTeam: losers[0],
      awayTeam: losers[1],
      round: "third",
      completed: false
    };

    const updatedMatches = [...completedSemis, thirdPlaceMatch, finalMatch];
    setKnockoutMatches(updatedMatches);
    if (autoSave) {
      setSavedMatches(updatedMatches);
    }
  };

  useEffect(() => {
    const semis = matches.filter(m => m.round === "semi");
    const completedSemis = semis.filter(m => m.completed);
    const hasExistingFinals = matches.some(m => m.round === "final" || m.round === "third");

    if (completedSemis.length === 2 && !hasExistingFinals) {
      generateFinalMatches();
    }
  }, [matches]);

  // Check if we have any qualification path
  const hasQuarterFinals = quarterGroups && Array.isArray(quarterFixtures) && quarterFixtures.length > 0;
  const hasGroupStage = groupStageMatches.length > 0 && groupStageMatches.every(m => m.completed);
  
  if (!hasQuarterFinals && !hasGroupStage) {
    return (
      <Alert>
        <AlertDescription>
          Complete group stage matches or set up quarter-finals to proceed to semi-finals.
        </AlertDescription>
      </Alert>
    );
  }

  if (hasQuarterFinals && !quarterFixtures.every(m => m.completed)) {
    return (
      <Alert>
        <AlertDescription>
          Complete all quarter-final matches to proceed to semi-finals.
        </AlertDescription>
      </Alert>
    );
  }

  const semiFinals = matches.filter(m => m.round === "semi");
  const final = matches.find(m => m.round === "final");
  const thirdPlace = matches.find(m => m.round === "third");

  return (
    <div className="space-y-8">
      <SaveMatchesToggle enabled={autoSave} onToggle={setAutoSave} />
      
      <KnockoutStandings matches={matches} />

      {semiFinals.length > 0 && (
        <MatchList 
          matches={semiFinals}
          groupTitle="Semi-Finals"
          showPenalties={true}
          onUpdateScore={handleUpdateScore}
        />
      )}
      
      {thirdPlace && (
        <MatchList
          matches={[thirdPlace]}
          groupTitle="Third Place Play-off"
          showPenalties={true}
          onUpdateScore={handleUpdateScore}
        />
      )}
      
      {final && (
        <MatchList
          matches={[final]}
          groupTitle="Final"
          showPenalties={true}
          onUpdateScore={handleUpdateScore}
        />
      )}
    </div>
  );
}