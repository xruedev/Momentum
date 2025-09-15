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
  const [isAdding, setIsAdding] = useState(false);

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
        setIsAdding(false);
      }
    } catch (error) {
      console.error("Error adding hours:", error);
    }
  };

  const handleQuickAdd = async (hours: number) => {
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
      }
    } catch (error) {
      console.error("Error adding hours:", error);
    }
  };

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

        {/* Quick Add Buttons */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Añadir tiempo</span>
            <div className="flex gap-1">
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleQuickAdd(0.5)}
                className="h-8 w-8 p-0"
              >
                +0.5h
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleQuickAdd(1)}
                className="h-8 w-8 p-0"
              >
                +1h
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleQuickAdd(2)}
                className="h-8 w-8 p-0"
              >
                +2h
              </Button>
            </div>
          </div>
        </div>

        {/* Custom Hours Input */}
        <div className="space-y-2">
          {isAdding ? (
            <div className="flex gap-2">
              <Input
                type="number"
                step="0.5"
                min="0"
                value={hoursInput}
                onChange={(e) => setHoursInput(e.target.value)}
                placeholder="Horas"
                className="flex-1"
              />
              <Button
                size="sm"
                onClick={handleAddHours}
                disabled={!hoursInput || parseFloat(hoursInput) <= 0}
              >
                <Plus className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setIsAdding(false);
                  setHoursInput("");
                }}
              >
                <Minus className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <Button
              variant="outline"
              onClick={() => setIsAdding(true)}
              className="w-full"
            >
              <Clock className="h-4 w-4 mr-2" />
              Añadir tiempo personalizado
            </Button>
          )}
        </div>

        {/* Global Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progreso global</span>
            <span className="font-medium">
              {objective.totalHoursCompleted.toFixed(1)}h / {objective.totalHours.toFixed(1)}h
            </span>
          </div>
          <Progress value={objective.globalProgress} className="h-2" />
          <div className="text-xs text-muted-foreground text-center">
            {objective.globalProgress.toFixed(1)}% completado
          </div>
        </div>

        {/* Objective Info */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="text-center">
            <div className="font-medium">{objective.weeklyHours}h</div>
            <div className="text-xs text-muted-foreground">por semana</div>
          </div>
          <div className="text-center">
            <div className="font-medium">{objective.weeksRemaining}</div>
            <div className="text-xs text-muted-foreground">semanas restantes</div>
          </div>
        </div>

        {/* End Date */}
        <div className="text-center text-sm text-muted-foreground">
          Fecha fin: {formatDate(objective.endDate)}
        </div>
      </CardContent>
    </Card>
  );
}
