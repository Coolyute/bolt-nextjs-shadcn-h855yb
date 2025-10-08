"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import TeamList from "./TeamList";
import GroupStage from "./GroupStage";
import Fixtures from "./Fixtures";
import Standings from "./Standings";
import QuarterFinals from "./QuarterFinals";
import KnockoutStage from "./KnockoutStage";
import SettingsTab from "./SettingsTab";
import ReportTab from "./ReportTab";
import TopScorers from "./TopScorers";
import AddTeamForm from "./AddTeamForm";
import { Team, Match, QuarterGroups, Player } from "@/types/tournament";

interface TournamentTabsProps {
  teams: Team[];
  matches: Match[];
  knockoutMatches: Match[];
  onRemoveTeam: (id: string) => void;
  onEditTeam: (id: string, newName: string) => void;
  onAssignGroups: () => void;
  onGenerateFixtures: (group: string) => void;
  onUpdateScore: (matchId: string, homeScore: number, awayScore: number) => void;
  onClearData: () => void;
  onClearGroups: () => void;
  onClearFixtures: () => void;
  onClearQuarters: () => void;
  onClearKnockout: () => void;
  onExportData: () => void;
  onImportData: (event: React.ChangeEvent<HTMLInputElement>) => void;
  newTeamName: string;
  onNameChange: (name: string) => void;
  onAddTeam: () => void;
  onAddMultipleTeams: (teams: string[]) => void;
  groups: string[];
  onAddGroup: () => void;
  onRemoveGroup: (group: string) => void;
  onMoveTeam: (teamId: string, toGroup: string | undefined) => void;
  hasGeneratedFixtures: boolean;
  quarterGroups: QuarterGroups | null;
  quarterFixtures: Match[];
  setQuarterGroups: (groups: QuarterGroups | null) => void;
  setQuarterFixtures: (fixtures: Match[]) => void;
  setKnockoutMatches: (matches: Match[]) => void;
  onAddMatch: (homeTeamId: string, awayTeamId: string, group?: string) => void;
  onRemoveMatch: (matchId: string) => void;
  onEditMatch: (matchId: string, homeTeamId: string, awayTeamId: string) => void;
  onUpdateTeamPlayers: (teamId: string, updates: {
    addPlayer?: Omit<Player, "id">;
    removePlayerId?: string;
    editPlayer?: { id: string; updates: Partial<Omit<Player, "id">> };
  }) => void;
}

export default function TournamentTabs({
  teams,
  matches,
  knockoutMatches,
  onRemoveTeam,
  onEditTeam,
  onAssignGroups,
  onGenerateFixtures,
  onUpdateScore,
  onClearData,
  onClearGroups,
  onClearFixtures,
  onClearQuarters,
  onExportData,
  onImportData,
  onClearKnockout,
  newTeamName,
  onNameChange,
  onAddTeam,
  onAddMultipleTeams,
  groups,
  onAddGroup,
  onRemoveGroup,
  onMoveTeam,
  hasGeneratedFixtures,
  quarterGroups,
  quarterFixtures,
  setQuarterGroups,
  setQuarterFixtures,
  setKnockoutMatches,
  onAddMatch,
  onRemoveMatch,
  onEditMatch,
  onUpdateTeamPlayers
}: TournamentTabsProps) {
  return (
    <Tabs defaultValue="teams" className="space-y-4">
      <TabsList className="grid w-full grid-cols-9 bg-blue-50 dark:bg-blue-950">
        <TabsTrigger 
          value="teams"
          className="data-[state=active]:bg-blue-600 data-[state=active]:text-white"
        >
          Teams
        </TabsTrigger>
        <TabsTrigger 
          value="groups"
          className="data-[state=active]:bg-blue-600 data-[state=active]:text-white"
        >
          Groups
        </TabsTrigger>
        <TabsTrigger 
          value="fixtures"
          className="data-[state=active]:bg-blue-600 data-[state=active]:text-white"
        >
          Fixtures
        </TabsTrigger>
        <TabsTrigger 
          value="standings"
          className="data-[state=active]:bg-blue-600 data-[state=active]:text-white"
        >
          Standings
        </TabsTrigger>
        <TabsTrigger 
          value="scorers"
          className="data-[state=active]:bg-blue-600 data-[state=active]:text-white"
        >
          Top Scorers
        </TabsTrigger>
        <TabsTrigger 
          value="quarters"
          className="data-[state=active]:bg-blue-600 data-[state=active]:text-white"
        >
          Quarter Final
        </TabsTrigger>
        <TabsTrigger 
          value="knockout"
          className="data-[state=active]:bg-blue-600 data-[state=active]:text-white"
        >
          Semis/Final
        </TabsTrigger>
        <TabsTrigger 
          value="report"
          className="data-[state=active]:bg-blue-600 data-[state=active]:text-white"
        >
          Report
        </TabsTrigger>
        <TabsTrigger 
          value="settings"
          className="data-[state=active]:bg-blue-600 data-[state=active]:text-white"
        >
          Settings
        </TabsTrigger>
      </TabsList>

      <TabsContent value="teams" className="space-y-4">
        <AddTeamForm
          newTeamName={newTeamName}
          onNameChange={onNameChange}
          onAddTeam={onAddTeam}
          onAddMultipleTeams={onAddMultipleTeams}
        />
        <TeamList
          teams={teams}
          onRemoveTeam={onRemoveTeam}
          onEditTeam={onEditTeam}
          onUpdateTeamPlayers={onUpdateTeamPlayers}
        />
      </TabsContent>

      <TabsContent value="groups" className="space-y-4">
        <GroupStage 
          teams={teams} 
          onAssignGroups={onAssignGroups}
          groups={groups}
          onAddGroup={onAddGroup}
          onRemoveGroup={onRemoveGroup}
          onMoveTeam={onMoveTeam}
        />
      </TabsContent>

      <TabsContent value="fixtures" className="space-y-4">
        <Fixtures 
          matches={matches}
          teams={teams}
          onUpdateScore={onUpdateScore}
          onGenerateFixtures={onGenerateFixtures}
          onAddMatch={onAddMatch}
          onRemoveMatch={onRemoveMatch}
          onEditMatch={onEditMatch}
          hasGeneratedFixtures={hasGeneratedFixtures}
          groups={groups}
        />
      </TabsContent>

      <TabsContent value="standings" className="space-y-4">
        <Standings teams={teams} matches={matches} />
      </TabsContent>

      <TabsContent value="scorers" className="space-y-4">
        <TopScorers 
          teams={teams} 
          onUpdateTeamPlayers={onUpdateTeamPlayers}
        />
      </TabsContent>

      <TabsContent value="quarters" className="space-y-4">
        <QuarterFinals
          matches={matches}
          teams={teams}
          quarterGroups={quarterGroups}
          quarterFixtures={quarterFixtures}
          setQuarterGroups={setQuarterGroups}
          setQuarterFixtures={setQuarterFixtures}
        />
      </TabsContent>

      <TabsContent value="knockout" className="space-y-4">
        <KnockoutStage
          matches={knockoutMatches}
          onUpdateScore={onUpdateScore}
          quarterGroups={quarterGroups}
          quarterFixtures={quarterFixtures}
          setKnockoutMatches={setKnockoutMatches}
          teams={teams}
          groupStageMatches={matches}
        />
      </TabsContent>

      <TabsContent value="report" className="space-y-4">
        <ReportTab
          teams={teams}
          matches={matches}
          knockoutMatches={knockoutMatches}
          quarterGroups={quarterGroups}
          quarterFixtures={quarterFixtures}
        />
      </TabsContent>

      <TabsContent value="settings" className="space-y-4">
        <SettingsTab 
          onClearData={onClearData}
          onClearGroups={onClearGroups}
          onClearFixtures={onClearFixtures}
          onClearQuarters={onClearQuarters}
          onClearKnockout={onClearKnockout}
          onExportData={onExportData}
          onImportData={onImportData}
        />
      </TabsContent>
    </Tabs>
  );
}