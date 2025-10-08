"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Trash2, Download, Upload, Users, Calendar, Trophy } from "lucide-react";
import { useRef } from "react";

interface SettingsTabProps {
  onClearData: () => void;
  onClearGroups: () => void;
  onClearFixtures: () => void;
  onClearQuarters: () => void;
  onClearKnockout: () => void;
  onExportData: () => void;
  onImportData: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function SettingsTab({ 
  onClearData, 
  onClearGroups,
  onClearFixtures,
  onClearQuarters,
  onClearKnockout,
  onExportData, 
  onImportData 
}: SettingsTabProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Data Management</h3>
        <div className="space-y-4">
          <div className="flex flex-wrap gap-4">
            <Button variant="outline" onClick={onExportData}>
              <Download className="mr-2 h-4 w-4" />
              Export Tournament Data
            </Button>
            
            <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
              <Upload className="mr-2 h-4 w-4" />
              Import Tournament Data
            </Button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={onImportData}
              accept=".json"
              className="hidden"
            />
          </div>

          <div className="flex flex-wrap gap-4">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="border-blue-500 text-blue-500 hover:bg-blue-50">
                  <Calendar className="mr-2 h-4 w-4" />
                  Clear Fixtures
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Clear all fixtures and results?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will remove all matches and reset team statistics, but keep teams and their group assignments.
                    You can regenerate fixtures after clearing.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={onClearFixtures}
                    className="bg-blue-500 text-white hover:bg-blue-600"
                  >
                    Clear Fixtures
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="border-amber-500 text-amber-500 hover:bg-amber-50">
                  <Users className="mr-2 h-4 w-4" />
                  Clear Groups
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Clear all group assignments?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will remove all teams from their groups and reset the group structure.
                    Teams will not be deleted, but all matches and results will be cleared.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={onClearGroups}
                    className="bg-amber-500 text-white hover:bg-amber-600"
                  >
                    Clear Groups
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="border-purple-500 text-purple-500 hover:bg-purple-50">
                  <Trophy className="mr-2 h-4 w-4" />
                  Clear Quarter-Finals
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Clear quarter-final stage?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will remove all quarter-final groups, matches, and results.
                    Group stage data will be preserved.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={onClearQuarters}
                    className="bg-purple-500 text-white hover:bg-purple-600"
                  >
                    Clear Quarter-Finals
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="border-red-500 text-red-500 hover:bg-red-50">
                  <Trophy className="mr-2 h-4 w-4" />
                  Clear Knockout Stage
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Clear knockout stage matches?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will remove all semi-final, third-place, and final matches.
                    Quarter-finals and group stage data will be preserved.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={onClearKnockout}
                    className="bg-red-500 text-white hover:bg-red-600"
                  >
                    Clear Knockout Stage
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Clear All Data
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete all tournament data
                    including teams, matches, and results.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={onClearData}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Clear All Data
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Data Persistence</h3>
        <p className="text-muted-foreground mb-4">
          Your tournament data is automatically saved in your browser's local storage. To prevent data loss:
        </p>
        <ul className="list-disc list-inside space-y-2 text-muted-foreground">
          <li>Export your data regularly using the button above</li>
          <li>Keep the exported JSON file as a backup</li>
          <li>Import the backup file if you need to restore your data</li>
        </ul>
      </Card>
    </div>
  );
}