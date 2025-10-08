"use client";

import { Match, Team } from "@/types/tournament";
import { Card } from "@/components/ui/card";
import { getMatchWinner, getMatchLoser } from "@/lib/utils/match";

interface KnockoutStandingsProps {
  matches: Match[];
}

export default function KnockoutStandings({ matches }: KnockoutStandingsProps) {
  const semiFinals = matches.filter(m => m.round === "semi");
  const final = matches.find(m => m.round === "final");
  const thirdPlace = matches.find(m => m.round === "third");

  const getSemiFinalists = (): Team[] => {
    return semiFinals.flatMap(match => [match.homeTeam, match.awayTeam]);
  };

  const getFinalists = (): Team[] => {
    return semiFinals
      .filter(match => match.completed)
      .map(match => getMatchWinner(match))
      .filter((team): team is Team => team !== null);
  };

  const getThirdPlaceTeams = (): Team[] => {
    return semiFinals
      .filter(match => match.completed)
      .map(match => getMatchLoser(match))
      .filter((team): team is Team => team !== null);
  };

  const getWinner = (): Team | null => {
    if (!final?.completed) return null;
    return getMatchWinner(final);
  };

  const getRunnerUp = (): Team | null => {
    if (!final?.completed) return null;
    return getMatchLoser(final);
  };

  const getThirdPlace = (): Team | null => {
    if (!thirdPlace?.completed) return null;
    return getMatchWinner(thirdPlace);
  };

  const getFourthPlace = (): Team | null => {
    if (!thirdPlace?.completed) return null;
    return getMatchLoser(thirdPlace);
  };

  return (
    <Card className="p-6">
      <h2 className="text-2xl font-semibold mb-6">Knockout Stage Progress</h2>
      
      <div className="space-y-8">
        <div>
          <h3 className="text-lg font-medium mb-4">Semi-Finalists</h3>
          <div className="grid grid-cols-2 gap-4">
            {getSemiFinalists().map(team => (
              <div 
                key={team.id}
                className="p-3 bg-secondary rounded-md text-center font-medium"
              >
                {team.name}
              </div>
            ))}
          </div>
        </div>

        {getFinalists().length > 0 && (
          <div>
            <h3 className="text-lg font-medium mb-4">Finalists</h3>
            <div className="grid grid-cols-2 gap-4">
              {getFinalists().map(team => (
                <div 
                  key={team.id}
                  className="p-3 bg-blue-100 dark:bg-blue-900 rounded-md text-center font-medium"
                >
                  {team.name}
                </div>
              ))}
            </div>
          </div>
        )}

        {getThirdPlaceTeams().length > 0 && (
          <div>
            <h3 className="text-lg font-medium mb-4">Third Place Play-off</h3>
            <div className="grid grid-cols-2 gap-4">
              {getThirdPlaceTeams().map(team => (
                <div 
                  key={team.id}
                  className="p-3 bg-amber-100 dark:bg-amber-900 rounded-md text-center font-medium"
                >
                  {team.name}
                </div>
              ))}
            </div>
          </div>
        )}

        {final?.completed && (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-medium mb-2">Tournament Winner</h3>
              <div className="p-4 bg-gradient-to-r from-yellow-400 to-yellow-600 text-white rounded-md">
                <div className="text-center">
                  <span className="text-3xl">🏆</span>
                  <p className="text-xl font-bold mt-2">{getWinner()?.name}</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium mb-2">Runner-up</h3>
              <div className="p-4 bg-gradient-to-r from-gray-300 to-gray-400 text-white rounded-md">
                <div className="text-center">
                  <span className="text-2xl">🥈</span>
                  <p className="text-lg font-bold mt-2">{getRunnerUp()?.name}</p>
                </div>
              </div>
            </div>

            {thirdPlace?.completed && (
              <>
                <div>
                  <h3 className="text-lg font-medium mb-2">Third Place</h3>
                  <div className="p-4 bg-gradient-to-r from-amber-600 to-amber-700 text-white rounded-md">
                    <div className="text-center">
                      <span className="text-2xl">🥉</span>
                      <p className="text-lg font-bold mt-2">{getThirdPlace()?.name}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium mb-2">Fourth Place</h3>
                  <div className="p-4 bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-md">
                    <div className="text-center">
                      <p className="text-lg font-bold">{getFourthPlace()?.name}</p>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}