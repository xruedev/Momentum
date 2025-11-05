"use client";

import { ObjectiveWithProgress } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Clock, Plus, Minus } from "lucide-react";
import { useState } from "react";

interface DailyObjectiveCardProps {
  objective: ObjectiveWithProgress;
  onUpdate: () => void;
}

export function DailyObjectiveCard({ objective, onUpdate }: DailyObjectiveCardProps) {
  const [hoursInput, setHoursInput] = useState("");

  const handleAddHours = async () => {
    const hours = parseFloat(hoursInput);
    if (isNaN(hours) || hours <= 0) return;

    try {
      const response = await fetch("/api/daily-records", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          objectiveId: objective.id,
          date: new Date().toISOString().split('T')[0],
          hoursCompleted: hours,
        }),
      });

      if (response.ok) {
        onUpdate();
        setHoursInput("");
      }
    } catch (error) {
      console.error("Error adding hours:", error);
    }
  };

  // Quick add removed in favor of a single inline custom time input

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold">{objective.name}</CardTitle>
        {objective.description && (
          <p className="text-sm text-muted-foreground">{objective.description}</p>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Today's Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progreso de hoy</span>
            <span className="font-medium">
              {objective.todayHoursCompleted.toFixed(1)}h / {objective.todayHoursPlanned.toFixed(1)}h
            </span>
          </div>
          <Progress value={objective.todayProgress} className="h-2" />
          <div className="text-xs text-muted-foreground text-center">
            {objective.todayProgress.toFixed(1)}% completado
          </div>
        </div>

        {/* Add Time - Inline custom input */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Añadir tiempo</span>
            <div className="flex gap-2 items-center w-2/3 max-w-[260px]">
              <Input
                type="number"
                step="0.5"
                min="0"
                value={hoursInput}
                onChange={(e) => setHoursInput(e.target.value)}
                placeholder="Horas"
                className="flex-1 h-8"
              />
              <Button
                size="sm"
                onClick={handleAddHours}
                disabled={!hoursInput || parseFloat(hoursInput) <= 0}
              >
                Añadir
              </Button>
            </div>
          </div>
        </div>

        {/* End date hidden in daily view */}
      </CardContent>
    </Card>
  );
}
