"use client";

import { Match } from "@/types/tournament";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Edit2 } from "lucide-react";
import { useState } from "react";

interface MatchCardProps {
  match: Match;
  title?: string;
  showPenalties?: boolean;
  onUpdateScore: (
    matchId: string,
    homeScore: number,
    awayScore: number,
    homePenalties?: number,
    awayPenalties?: number
  ) => void;
}

export default function MatchCard({
  match,
  title,
  showPenalties,
  onUpdateScore
}: MatchCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [scores, setScores] = useState({
    home: "",
    away: "",
    homePenalties: "",
    awayPenalties: ""
  });

  const handleEditStart = () => {
    setIsEditing(true);
    setScores({
      home: match.homeScore?.toString() || "",
      away: match.awayScore?.toString() || "",
      homePenalties: match.homePenalties?.toString() || "",
      awayPenalties: match.awayPenalties?.toString() || ""
    });
  };

  const handleScoreSubmit = () => {
    const homeScore = parseInt(scores.home);
    const awayScore = parseInt(scores.away);

    if (isNaN(homeScore) || isNaN(awayScore)) return;

    if (homeScore === awayScore && showPenalties) {
      const homePenalties = parseInt(scores.homePenalties || "0");
      const awayPenalties = parseInt(scores.awayPenalties || "0");
      
      if (isNaN(homePenalties) || isNaN(awayPenalties)) return;
      
      onUpdateScore(match.id, homeScore, awayScore, homePenalties, awayPenalties);
    } else {
      onUpdateScore(match.id, homeScore, awayScore);
    }

    setIsEditing(false);
  };

  return (
    <div className="p-6 bg-card rounded-lg border">
      {title && <h3 className="text-xl font-semibold mb-6">{title}</h3>}
      
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1 text-right font-medium">
          {match.homeTeam.name}
        </div>
        
        {match.completed && !isEditing ? (
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold">{match.homeScore}</span>
            <span className="text-muted-foreground">-</span>
            <span className="text-xl font-bold">{match.awayScore}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleEditStart}
            >
              <Edit2 className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min="0"
              className="w-16 text-center text-lg"
              placeholder="0"
              value={scores.home}
              onChange={(e) => setScores(prev => ({ ...prev, home: e.target.value }))}
            />
            <span className="text-muted-foreground text-lg">-</span>
            <Input
              type="number"
              min="0"
              className="w-16 text-center text-lg"
              placeholder="0"
              value={scores.away}
              onChange={(e) => setScores(prev => ({ ...prev, away: e.target.value }))}
            />
          </div>
        )}
        
        <div className="flex-1 text-left font-medium">
          {match.awayTeam.name}
        </div>
      </div>

      {showPenalties && (scores.home === scores.away || match.homeScore === match.awayScore) && (
        <div className="flex items-center justify-center mt-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Penalties:</span>
            {match.completed && !isEditing ? (
              <div className="flex items-center gap-2">
                <span className="text-lg font-semibold">{match.homePenalties}</span>
                <span className="text-muted-foreground">-</span>
                <span className="text-lg font-semibold">{match.awayPenalties}</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  min="0"
                  className="w-16 text-center"
                  placeholder="0"
                  value={scores.homePenalties}
                  onChange={(e) => setScores(prev => ({ ...prev, homePenalties: e.target.value }))}
                />
                <span className="text-muted-foreground">-</span>
                <Input
                  type="number"
                  min="0"
                  className="w-16 text-center"
                  placeholder="0"
                  value={scores.awayPenalties}
                  onChange={(e) => setScores(prev => ({ ...prev, awayPenalties: e.target.value }))}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {(!match.completed || isEditing) && (
        <div className="flex justify-center mt-4">
          <Button
            size="sm"
            onClick={handleScoreSubmit}
          >
            {isEditing ? "Update" : "Submit"}
          </Button>
        </div>
      )}
    </div>
  );
}