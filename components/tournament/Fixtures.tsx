"use client";

import { Match } from "@/types/tournament";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import MatchList from "./match/MatchList";
import { useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import ManualFixtureManager from "./fixtures/ManualFixtureManager";

interface FixturesProps {
  matches: Match[];
  onUpdateScore: (matchId: string, homeScore: number, awayScore: number) => void;
  onGenerateFixtures: (group: string) => void;
  hasGeneratedFixtures: boolean;
  groups: string[];
  teams: Team[];
  onAddMatch: (homeTeam: Team, awayTeam: Team, group: string) => void;
  onRemoveMatch: (matchId: string) => void;
  onEditMatch: (matchId: string, homeTeam: Team, awayTeam: Team) => void;
}

export default function Fixtures({ 
  matches, 
  onUpdateScore, 
  onGenerateFixtures,
  groups,
  teams,
  onAddMatch,
  onRemoveMatch,
  onEditMatch
}: FixturesProps) {
  const [generatingGroup, setGeneratingGroup] = useState<string | null>(null);
  const [manualMode, setManualMode] = useState<boolean>(false);
  const { toast } = useToast();

  // Track generated fixtures per group
  const generatedGroups = new Set(matches.map(match => match.group).filter(Boolean));

  const handleGenerateFixtures = async (group: string) => {
    if (generatingGroup) return;

    try {
      setGeneratingGroup(group);
      onGenerateFixtures(group);

      // If we're clearing fixtures, show success message
      if (generatedGroups.has(group)) {
        toast({
          title: "Fixtures cleared",
          description: `Successfully cleared fixtures for Group ${group}`,
        });
        return;
      }

      // Check if fixtures were generated successfully
      const newGroupMatches = matches.filter(match => match.group === group);
      if (newGroupMatches.length === 0) {
        throw new Error(`Unable to generate fixtures for Group ${group}. Make sure there are enough teams in the group.`);
      }

      toast({
        title: "Fixtures generated",
        description: `Successfully generated fixtures for Group ${group}`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setGeneratingGroup(null);
    }
  };

  if (groups.length === 0) {
    return (
      <Alert>
        <AlertDescription>
          Create groups first to generate fixtures.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-8">
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Fixture Management</h3>
          <div className="flex items-center gap-4">
            <Button
              variant={manualMode ? "default" : "outline"}
              onClick={() => setManualMode(true)}
            >
              Manual Mode
            </Button>
            <Button
              variant={!manualMode ? "default" : "outline"}
              onClick={() => setManualMode(false)}
            >
              Auto Generate
            </Button>
          </div>
        </div>
        
        {manualMode ? (
          <div className="text-sm text-muted-foreground">
            Manual mode: Add, edit, and remove matches yourself for complete control over the schedule.
          </div>
        ) : (
          <div className="space-y-4">
            {groups.map((group) => (
              <div key={group} className="flex items-center justify-between">
                <Label htmlFor={`generate-${group}`} className="flex items-center gap-2">
                  Generate fixtures for Group {group}
                </Label>
                <div className="flex items-center gap-4">
                  {generatingGroup === group && (
                    <span className="text-sm text-muted-foreground">
                      Generating...
                    </span>
                  )}
                  <Switch
                    id={`generate-${group}`}
                    checked={generatedGroups.has(group)}
                    onCheckedChange={() => handleGenerateFixtures(group)}
                    disabled={!!generatingGroup}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <div className="space-y-8">
        {manualMode ? (
          groups.map((group) => (
            <ManualFixtureManager
              key={group}
              teams={teams}
              matches={matches}
              group={group}
              onAddMatch={onAddMatch}
              onRemoveMatch={onRemoveMatch}
              onEditMatch={onEditMatch}
              onUpdateScore={onUpdateScore}
            />
          ))
        ) : (
          groups.map((group) => {
            const groupMatches = matches.filter(match => match.group === group);
            if (groupMatches.length === 0) return null;

            return (
              <MatchList
                key={group}
                matches={groupMatches}
                groupTitle={`Group ${group}`}
                onUpdateScore={onUpdateScore}
              />
            );
          })
        )}
      </div>
    </div>
  );
}