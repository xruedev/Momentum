"use client";

import { ActivityWithProgress } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";
import { useMemo, useState } from "react";

interface DailyActivityCardProps {
  activity: ActivityWithProgress;
  onUpdate: () => void;
}

export function DailyActivityCard({ activity, onUpdate }: DailyActivityCardProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [isCompletedTodayOptimistic, setIsCompletedTodayOptimistic] = useState(activity.isCompletedToday);

  const todayIsInFrequency = useMemo(() => {
    const todayIndex = new Date().getDay();
    return activity.frequency.includes(todayIndex);
  }, [activity.frequency]);

  // Weekly progress is removed from Daily card

  const handleToggleCompletion = async () => {
    if (isSaving) return;
    setIsSaving(true);

    // Optimistic update
    const nextCompleted = !isCompletedTodayOptimistic;
    setIsCompletedTodayOptimistic(nextCompleted);

    try {
      const response = await fetch("/api/daily-records", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          activityId: activity.id,
          date: new Date().toISOString().split('T')[0],
          isCompleted: nextCompleted,
        }),
      });

      if (response.ok) {
        onUpdate();
      } else {
        // revert on failure
        setIsCompletedTodayOptimistic(!nextCompleted);
      }
    } catch (error) {
      console.error("Error updating activity:", error);
      // revert on error
      setIsCompletedTodayOptimistic(!nextCompleted);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card className={`w-full ${isCompletedTodayOptimistic ? "border-2 border-emerald-500" : ""}`}>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold">{activity.name}</CardTitle>
        {activity.description && (
          <p className="text-sm text-muted-foreground">{activity.description}</p>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Frequency (compact) */}
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Frecuencia {activity.frequency.length} días</span>
          <span className="font-medium truncate max-w-[60%] text-right">{activity.frequencyText}</span>
        </div>

        {/* Weekly progress removed in Daily card */}

        {/* Today's Status */}
        <div className="flex items-center space-x-2 text-sm">
          <div className={`w-2 h-2 rounded-full ${
            isCompletedTodayOptimistic ? "bg-green-500" : "bg-gray-400"
          }`} />
          <span className="text-muted-foreground">
            {isCompletedTodayOptimistic ? "Completado hoy" : "Pendiente hoy"}
          </span>
        </div>

        {/* Quick Action Button */}
        <Button
          onClick={handleToggleCompletion}
          className="w-full"
          variant={isCompletedTodayOptimistic ? "outline" : "default"}
          disabled={isSaving}
        >
          {isCompletedTodayOptimistic ? (
            <>
              <CheckCircle className="h-4 w-4 mr-2" />
              Completado
            </>
          ) : (
            <>
              <CheckCircle className="h-4 w-4 mr-2" />
              {isSaving ? "Guardando..." : "Marcar completado"}
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
