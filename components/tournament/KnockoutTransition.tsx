"use client";

import { useState, useEffect } from "react";
import { Team } from "@/types/tournament";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { determineKnockoutStage, getQualifiedTeams } from "@/lib/utils/knockout";

interface KnockoutTransitionProps {
  teams: Team[];
  allMatchesComplete: boolean;
  onProceed: (qualifiedTeams: Team[]) => void;
}

export default function KnockoutTransition({
  teams,
  allMatchesComplete,
  onProceed
}: KnockoutTransitionProps) {
  const [stageInfo, setStageInfo] = useState<ReturnType<typeof determineKnockoutStage> | null>(null);

  useEffect(() => {
    if (teams.length > 0) {
      setStageInfo(determineKnockoutStage(teams.length));
    }
  }, [teams.length]);

  if (teams.length === 0 || !stageInfo) {
    return (
      <Alert>
        <AlertDescription>
          No teams available for knockout stage qualification.
        </AlertDescription>
      </Alert>
    );
  }

  if (!allMatchesComplete) {
    return (
      <Alert>
        <AlertDescription>
          Complete all group stage matches to proceed to the knockout stage.
        </AlertDescription>
      </Alert>
    );
  }

  const handleProceed = () => {
    try {
      const qualifiedTeams = getQualifiedTeams(teams, stageInfo.teamsAdvancing);
      console.log('Proceeding with qualified teams:', qualifiedTeams);
      onProceed(qualifiedTeams);
    } catch (error) {
      console.error('Error in handleProceed:', error);
      onProceed([]);
    }
  };

  return (
    <Card className="p-6">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold mb-2">Knockout Stage Qualification</h2>
          <p className="text-muted-foreground">
            Based on the number of participating teams ({teams.length}):
          </p>
        </div>

        <Alert>
          <AlertDescription>
            {stageInfo.message}
          </AlertDescription>
        </Alert>

        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Qualifying Teams</h3>
          <div className="grid gap-2">
            {(() => {
              try {
                const qualifiedTeams = getQualifiedTeams(teams, stageInfo.teamsAdvancing);
                return qualifiedTeams.map((team, index) => (
                  <div
                    key={team.id}
                    className="flex justify-between items-center p-3 bg-secondary rounded-lg"
                  >
                    <div className="flex items-center gap-4">
                      <span className="font-medium">{index + 1}.</span>
                      <span>{team.name}</span>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {team.points} pts ({team.goalsFor - team.goalsAgainst} GD)
                    </div>
                  </div>
                ));
              } catch (error) {
                console.error('Error getting qualified teams:', error);
                return (
                  <Alert>
                    <AlertDescription>
                      {error instanceof Error ? error.message : 'Error loading qualified teams'}
                    </AlertDescription>
                  </Alert>
                );
              }
            })()}
          </div>
        </div>

        <Button 
          className="w-full"
          onClick={handleProceed}
        >
          Proceed to {stageInfo.stage === "quarter-finals" ? "Quarter-Finals" : "Semi-Finals"}
        </Button>
      </div>
    </Card>
  );
}