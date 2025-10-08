"use client";

import { Team, Match, QuarterGroups } from "@/types/tournament";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Loader2, Users, ArrowRight, ArrowLeft } from "lucide-react";
import { useState, useCallback } from "react";
import { getQualifiedTeams, generateQuarterFinalMatches, generateSemiFinalMatches } from "@/lib/utils/knockout";
import { useToast } from "@/components/ui/use-toast";
import KnockoutTransition from "./KnockoutTransition";
import MatchList from "./match/MatchList";
import { shuffleArray } from "@/lib/fixtures/utils";
import StandingsTable from "./standings/StandingsTable";
import ManualFixtureManager from "./fixtures/ManualFixtureManager";

interface QuarterFinalsProps {
  matches: Match[];
  teams: Team[];
  quarterGroups: QuarterGroups | null;
  quarterFixtures: Match[];
  setQuarterGroups: (groups: QuarterGroups | null) => void;
  setQuarterFixtures: (fixtures: Match[]) => void;
  setKnockoutMatches: (matches: Match[]) => void;
}

export default function QuarterFinals({ 
  matches, 
  teams,
  quarterGroups,
  quarterFixtures,
  setQuarterGroups,
  setQuarterFixtures,
  setKnockoutMatches
}: QuarterFinalsProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [showManualSetup, setShowManualSetup] = useState(false);
  const [manualGroupX, setManualGroupX] = useState<Team[]>([]);
  const [manualGroupY, setManualGroupY] = useState<Team[]>([]);
  const { toast } = useToast();
  const [editMode, setEditMode] = useState(false);

  // Check if all group matches are completed
  const allGroupMatchesComplete = matches.every(m => m.completed);
  
  const handleKnockoutProceed = useCallback(async (qualifiedTeams: Team[]) => {
    try {
      setIsGenerating(true);

      console.log('Qualified teams received:', qualifiedTeams);

      if (!qualifiedTeams || qualifiedTeams.length === 0) {
        throw new Error('No qualified teams available. Please ensure all group stage matches are completed.');
      }

      if (qualifiedTeams.length === 4) {
        // 4 teams → Skip Quarters, go straight to Semi-Finals
        const result = generateSemiFinalMatches(qualifiedTeams);
        if (!result.success) {
          throw new Error(result.error || 'Failed to generate semi-final matches');
        }
        setKnockoutMatches(result.matches);
        toast({
          title: "Semi-finals generated",
          description: "Semi-final matches have been created successfully"
        });
      } else if (qualifiedTeams.length === 8) {
        // 8 teams → Generate Quarter-Finals
        const result = generateQuarterFinalMatches(qualifiedTeams);
        if (!result.success) {
          throw new Error(result.error || 'Failed to generate quarter-final matches');
        }
        setQuarterFixtures(result.matches);
        toast({
          title: "Quarter-finals generated",
          description: "Quarter-final matches have been created successfully"
        });
      } else {
        throw new Error(`Cannot proceed: exactly 4 or 8 teams are required for knockout stage, but received ${qualifiedTeams.length} teams.`);
      }
    } catch (error) {
      console.error('Error in handleKnockoutProceed:', error);
      toast({
        title: "Error generating matches",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  }, [setKnockoutMatches, setQuarterFixtures, toast]);

  const handleManualGeneration = () => {
    if (manualGroupX.length !== 4 || manualGroupY.length !== 4) {
      toast({
        title: "Invalid group configuration",
        description: "Each group must have exactly 4 teams",
        variant: "destructive"
      });
      return;
    }

    // Create quarter groups
    const newQuarterGroups: QuarterGroups = {
      groupX: manualGroupX,
      groupY: manualGroupY
    };

    // Generate fixtures for each group (round-robin)
    const generateGroupFixtures = (teams: Team[], group: string): Match[] => {
      const fixtures: Match[] = [];
      for (let i = 0; i < teams.length; i++) {
        for (let j = i + 1; j < teams.length; j++) {
          fixtures.push({
            id: crypto.randomUUID(),
            homeTeam: teams[i],
            awayTeam: teams[j],
            group,
            completed: false
          });
        }
      }
      return fixtures;
    };

    const groupXFixtures = generateGroupFixtures(manualGroupX, "X");
    const groupYFixtures = generateGroupFixtures(manualGroupY, "Y");

    setQuarterGroups(newQuarterGroups);
    setQuarterFixtures([...groupXFixtures, ...groupYFixtures]);
    setShowManualSetup(false);

    toast({
      title: "Quarter-final groups created",
      description: "Manual quarter-final groups and fixtures have been generated"
    });
  };

  const moveToGroupX = (team: Team) => {
    if (manualGroupX.length >= 4) return;
    setManualGroupX([...manualGroupX, team]);
    setManualGroupY(manualGroupY.filter(t => t.id !== team.id));
  };

  const moveToGroupY = (team: Team) => {
    if (manualGroupY.length >= 4) return;
    setManualGroupY([...manualGroupY, team]);
    setManualGroupX(manualGroupX.filter(t => t.id !== team.id));
  };

  const removeFromGroup = (team: Team) => {
    setManualGroupX(manualGroupX.filter(t => t.id !== team.id));
    setManualGroupY(manualGroupY.filter(t => t.id !== team.id));
  };

  const updateQuarterScore = (matchId: string, homeScore: number, awayScore: number) => {
    setQuarterFixtures(prevFixtures => 
      prevFixtures.map(match => 
        match.id === matchId
          ? { ...match, homeScore, awayScore, completed: true }
          : match
      )
    );
  };

  const handleAddMatch = (homeTeam: Team, awayTeam: Team, group: string) => {
    const newMatch: Match = {
      id: crypto.randomUUID(),
      homeTeam,
      awayTeam,
      group,
      completed: false
    };
    setQuarterFixtures([...quarterFixtures, newMatch]);
  };

  const handleRemoveMatch = (matchId: string) => {
    setQuarterFixtures(quarterFixtures.filter(match => match.id !== matchId));
  };

  const handleEditMatch = (matchId: string, homeTeam: Team, awayTeam: Team) => {
    setQuarterFixtures(quarterFixtures.map(match => 
      match.id === matchId 
        ? { ...match, homeTeam, awayTeam, completed: false, homeScore: undefined, awayScore: undefined }
        : match
    ));
  };

  const getGroupStandings = (group: string) => {
    const groupTeams = quarterGroups![group === "X" ? "groupX" : "groupY"];
    return groupTeams.map(team => {
      const teamMatches = quarterFixtures.filter(
        m => m.group === group && (m.homeTeam.id === team.id || m.awayTeam.id === team.id) && m.completed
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
        team,
        played,
        won,
        drawn,
        lost,
        goalsFor,
        goalsAgainst,
        goalDifference: goalsFor - goalsAgainst,
        points
      };
    }).sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
      return b.goalsFor - a.goalsFor;
    });
  };

  if (!allGroupMatchesComplete) {
    return (
      <Alert>
        <AlertDescription>
          Complete all group stage matches to proceed to the quarter-finals.
        </AlertDescription>
      </Alert>
    );
  }

  if (isGenerating) {
    return (
      <Card className="p-6">
        <div className="flex flex-col items-center justify-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-lg font-medium">Generating matches...</p>
        </div>
      </Card>
    );
  }

  // Show manual setup if requested
  if (showManualSetup) {
    const qualifiedTeams = getQualifiedTeams(teams, 8);
    const shuffledQualifiedTeams = shuffleArray(qualifiedTeams);
    const unassignedTeams = qualifiedTeams.filter(team => 
      !manualGroupX.some(t => t.id === team.id) && 
      !manualGroupY.some(t => t.id === team.id)
    );
    const shuffledUnassignedTeams = shuffleArray(unassignedTeams);

    return (
      <Card className="p-6">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Manual Quarter-Final Setup</h2>
            <Button variant="outline" onClick={() => setShowManualSetup(false)}>
              Cancel
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Unassigned Teams */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Available Teams</h3>
              <div className="space-y-2">
                {shuffledUnassignedTeams.map((team, index) => (
                  <div key={team.id} className="p-3 bg-secondary rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-medium">{team.name}</span>
                        <p className="text-sm text-muted-foreground">
                          {team.points} pts, GD: {team.goalsFor - team.goalsAgainst}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => moveToGroupX(team)}
                          disabled={manualGroupX.length >= 4}
                        >
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => moveToGroupY(team)}
                          disabled={manualGroupY.length >= 4}
                        >
                          <ArrowLeft className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Group X */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Group X ({manualGroupX.length}/4)</h3>
              <div className="space-y-2">
                {manualGroupX.map((team) => (
                  <div key={team.id} className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{team.name}</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => removeFromGroup(team)}
                      >
                        ×
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Group Y */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Group Y ({manualGroupY.length}/4)</h3>
              <div className="space-y-2">
                {manualGroupY.map((team) => (
                  <div key={team.id} className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{team.name}</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => removeFromGroup(team)}
                      >
                        ×
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-center">
            <Button
              onClick={handleManualGeneration}
              disabled={manualGroupX.length !== 4 || manualGroupY.length !== 4}
              className="px-8"
            >
              Generate Quarter-Final Fixtures
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  // If we have quarter-final fixtures, show them
  if (quarterFixtures.length > 0) {
    const groupXMatches = quarterFixtures.filter(m => m.group === "X");
    const groupYMatches = quarterFixtures.filter(m => m.group === "Y");

    return (
      <div className="space-y-8">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold">Quarter-Final Stage</h2>
            <div className="flex gap-2">
              <Button
                variant={editMode ? "default" : "outline"}
                onClick={() => setEditMode(!editMode)}
              >
                {editMode ? "View Mode" : "Edit Fixtures"}
              </Button>
            </div>
            <Button
              variant="outline"
              onClick={() => {
                setQuarterGroups(null);
                setQuarterFixtures([]);
              }}
            >
              Reset Quarter-Finals
            </Button>
          </div>

          {quarterGroups && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div>
                <h3 className="text-lg font-medium mb-3">Group X Teams</h3>
                <div className="space-y-2">
                  {quarterGroups.groupX.map((team) => (
                    <div key={team.id} className="p-2 bg-blue-100 dark:bg-blue-900 rounded">
                      {team.name}
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="text-lg font-medium mb-3">Group Y Teams</h3>
                <div className="space-y-2">
                  {quarterGroups.groupY.map((team) => (
                    <div key={team.id} className="p-2 bg-green-100 dark:bg-green-900 rounded">
                      {team.name}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </Card>

        {!editMode && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <StandingsTable
              standings={getGroupStandings("X")}
              title="Group X Standings"
            />
            <StandingsTable
              standings={getGroupStandings("Y")}
              title="Group Y Standings"
            />
          </div>
        )}

        {editMode ? (
          <div className="space-y-8">
            <ManualFixtureManager
              teams={quarterGroups?.groupX || []}
              matches={groupXMatches}
              group="X"
              onAddMatch={handleAddMatch}
              onRemoveMatch={handleRemoveMatch}
              onEditMatch={handleEditMatch}
              onUpdateScore={updateQuarterScore}
            />
            <ManualFixtureManager
              teams={quarterGroups?.groupY || []}
              matches={groupYMatches}
              group="Y"
              onAddMatch={handleAddMatch}
              onRemoveMatch={handleRemoveMatch}
              onEditMatch={handleEditMatch}
              onUpdateScore={updateQuarterScore}
            />
          </div>
        ) : (
          <>
            {groupXMatches.length > 0 && (
              <MatchList
                matches={groupXMatches}
                groupTitle="Group X Matches"
                onUpdateScore={updateQuarterScore}
              />
            )}

            {groupYMatches.length > 0 && (
              <MatchList
                matches={groupYMatches}
                groupTitle="Group Y Matches"
                onUpdateScore={updateQuarterScore}
              />
            )}
          </>
        )}
      </div>
    );
  }

  // Show the transition component with manual option
  return (
    <div className="space-y-6">
      <KnockoutTransition
        teams={teams}
        allMatchesComplete={allGroupMatchesComplete}
        onProceed={handleKnockoutProceed}
      />

      <Card className="p-6">
        <div className="text-center space-y-4">
          <h3 className="text-lg font-semibold">Or Create Manual Quarter-Finals</h3>
          <p className="text-muted-foreground">
            Manually assign the top 8 teams to quarter-final groups and generate custom fixtures
          </p>
          <Button
            variant="outline"
            onClick={() => setShowManualSetup(true)}
            className="gap-2"
          >
            <Users className="h-4 w-4" />
            Manual Quarter-Final Setup
          </Button>
        </div>
      </Card>
    </div>
  );
}