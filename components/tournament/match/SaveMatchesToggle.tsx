"use client";

import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Save } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { useEffect, useState } from "react";

interface SaveMatchesToggleProps {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
}

export default function SaveMatchesToggle({ enabled, onToggle }: SaveMatchesToggleProps) {
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleToggle = (checked: boolean) => {
    onToggle(checked);
    toast({
      title: checked ? "Auto-save enabled" : "Auto-save disabled",
      description: checked 
        ? "Match scores will be automatically saved"
        : "Match scores will not be saved",
    });
  };

  if (!mounted) return null;

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Save className="h-4 w-4 text-muted-foreground" />
          <Label htmlFor="save-matches">Auto-save match scores</Label>
        </div>
        <Switch
          id="save-matches"
          checked={enabled}
          onCheckedChange={handleToggle}
        />
      </div>
    </Card>
  );
}