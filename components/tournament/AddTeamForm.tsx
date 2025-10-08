"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";
import { useRef } from "react";
import { read, utils } from "xlsx";
import { useToast } from "@/components/ui/use-toast";

interface AddTeamFormProps {
  newTeamName: string;
  onNameChange: (name: string) => void;
  onAddTeam: () => void;
  onAddMultipleTeams: (teams: string[]) => void;
}

export default function AddTeamForm({ 
  newTeamName, 
  onNameChange, 
  onAddTeam,
  onAddMultipleTeams 
}: AddTeamFormProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExcelImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const data = await file.arrayBuffer();
      const workbook = read(data);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = utils.sheet_to_json<{ Name: string }>(worksheet);

      const teamNames = jsonData
        .map(row => row.Name || row['name'] || Object.values(row)[0])
        .filter(name => typeof name === 'string' && name.trim() !== '');

      if (teamNames.length === 0) {
        toast({
          title: "No valid team names found",
          description: "Please ensure your Excel file has a column with team names",
          variant: "destructive",
        });
        return;
      }

      onAddMultipleTeams(teamNames);
      
      toast({
        title: "Teams imported successfully",
        description: `${teamNames.length} teams have been imported`,
      });
    } catch (error) {
      toast({
        title: "Error importing teams",
        description: "Please check your Excel file format and try again",
        variant: "destructive",
      });
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <Input
          placeholder="Enter team name"
          value={newTeamName}
          onChange={(e) => onNameChange(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && onAddTeam()}
        />
        <Button onClick={onAddTeam}>Add Team</Button>
      </div>
      
      <div className="flex items-center gap-4">
        <Button 
          variant="outline" 
          onClick={() => fileInputRef.current?.click()}
          className="w-full"
        >
          <Upload className="mr-2 h-4 w-4" />
          Import Teams from Excel
        </Button>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleExcelImport}
          accept=".xlsx,.xls"
          className="hidden"
        />
      </div>

      <div className="text-sm text-muted-foreground">
        <p>Excel file format:</p>
        <ul className="list-disc list-inside">
          <li>First column should contain team names</li>
          <li>Header row can be "Name", "name", or any text</li>
          <li>Empty rows will be skipped</li>
        </ul>
      </div>
    </div>
  );
}