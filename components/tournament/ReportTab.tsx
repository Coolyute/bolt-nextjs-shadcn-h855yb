"use client";

import { Team, Match, QuarterGroups } from "@/types/tournament";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Printer } from "lucide-react";
import { useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { StandingsTable } from "./report/StandingsTable";
import { GroupPage } from "./report/GroupPage";
import { QuarterFinalsSection } from "./report/QuarterFinalsSection";
import { KnockoutSection } from "./report/KnockoutSection";
import { PrintStyles } from "./report/PrintStyles";
import { getUniqueGroups, getTeamsByGroup } from "@/lib/utils/tournament";

interface ReportTabProps {
  teams: Team[];
  matches: Match[];
  knockoutMatches: Match[];
  quarterGroups?: QuarterGroups | null;
  quarterFixtures?: Match[];
}

interface PrintSection {
  id: string;
  title: string;
  ref: React.RefObject<HTMLDivElement>;
  condition?: boolean;
}

export default function ReportTab({ 
  teams, 
  matches, 
  knockoutMatches,
  quarterGroups,
  quarterFixtures = []
}: ReportTabProps) {
  const [selectedSections, setSelectedSections] = useState<string[]>([]);
  
  const standingsRef = useRef<HTMLDivElement>(null);
  const groupMatchesRef = useRef<HTMLDivElement>(null);
  const quarterFinalsRef = useRef<HTMLDivElement>(null);
  const knockoutRef = useRef<HTMLDivElement>(null);

  const sections: PrintSection[] = [
    { 
      id: "standings", 
      title: "Group Stage Standings", 
      ref: standingsRef 
    },
    { 
      id: "groupMatches", 
      title: "Group Stage Matches", 
      ref: groupMatchesRef 
    },
    { 
      id: "quarterFinals", 
      title: "Quarter Finals", 
      ref: quarterFinalsRef,
      condition: !!quarterGroups && quarterFixtures.length > 0
    },
    { 
      id: "knockout", 
      title: "Knockout Stage", 
      ref: knockoutRef,
      condition: knockoutMatches.length > 0
    }
  ].filter(section => section.condition !== false);

  const handlePrint = useReactToPrint({
    content: () => {
      const container = document.createElement('div');
      container.className = 'print-container';
      
      selectedSections.forEach(sectionId => {
        const section = sections.find(s => s.id === sectionId);
        if (section?.ref.current) {
          const clone = section.ref.current.cloneNode(true) as HTMLElement;
          container.appendChild(clone);
        }
      });

      return container;
    },
  });

  const groups = getUniqueGroups(teams);

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Select Sections to Print</h3>
          <div className="grid gap-4">
            {sections.map((section) => (
              <div key={section.id} className="flex items-center space-x-2">
                <Checkbox
                  id={section.id}
                  checked={selectedSections.includes(section.id)}
                  onCheckedChange={(checked) => {
                    setSelectedSections(prev =>
                      checked
                        ? [...prev, section.id]
                        : prev.filter(id => id !== section.id)
                    );
                  }}
                />
                <Label htmlFor={section.id}>{section.title}</Label>
              </div>
            ))}
          </div>
          <Button
            onClick={handlePrint}
            disabled={selectedSections.length === 0}
            className="w-full mt-4"
          >
            <Printer className="mr-2 h-4 w-4" />
            Print Selected Sections
          </Button>
        </div>
      </Card>

      <div className="space-y-8">
        <div ref={standingsRef} className="print-section">
          <Card className="p-6">
            <h2 className="text-2xl font-semibold mb-6">Group Stage Standings</h2>
            <div className="space-y-8">
              {groups.map(group => (
                <StandingsTable 
                  key={group} 
                  teams={getTeamsByGroup(teams, group)} 
                  group={group} 
                />
              ))}
            </div>
          </Card>
        </div>

        <div ref={groupMatchesRef} className="print-section">
          <div className="space-y-8">
            {groups.map(group => (
              <GroupPage 
                key={group} 
                group={group} 
                teams={teams}
                matches={matches}
              />
            ))}
          </div>
        </div>

        {quarterGroups && quarterFixtures.length > 0 && (
          <div ref={quarterFinalsRef} className="print-section">
            <QuarterFinalsSection
              quarterGroups={quarterGroups}
              quarterFixtures={quarterFixtures}
            />
          </div>
        )}

        {knockoutMatches.length > 0 && (
          <div ref={knockoutRef} className="print-section">
            <KnockoutSection matches={knockoutMatches} />
          </div>
        )}
      </div>

      <PrintStyles />
    </div>
  );
}