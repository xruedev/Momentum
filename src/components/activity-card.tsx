"use client";

import { ActivityWithProgress } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, Edit, Trash2, Calendar } from "lucide-react";
import { useState } from "react";
import { EditActivityModal } from "./edit-activity-modal";

interface ActivityCardProps {
  activity: ActivityWithProgress;
  onUpdate: () => void;
}

export function ActivityCard({ activity, onUpdate }: ActivityCardProps) {
  const [showEditModal, setShowEditModal] = useState(false);

  const handleToggleCompletion = async () => {
    try {
      const response = await fetch("/api/daily-records", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          activityId: activity.id,
          date: new Date().toISOString().split('T')[0],
          isCompleted: !activity.isCompletedToday,
        }),
      });

      if (response.ok) {
        onUpdate();
      }
    } catch (error) {
      console.error("Error updating activity:", error);
    }
  };

  const handleDelete = async () => {
    if (!confirm("¿Estás seguro de que quieres eliminar esta actividad?")) {
      return;
    }

    try {
      const response = await fetch(`/api/activities/${activity.id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        onUpdate();
      }
    } catch (error) {
      console.error("Error deleting activity:", error);
    }
  };

  return (
    <>
      <Card className="w-full">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold">{activity.name}</CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowEditModal(true)}
              >
                <Edit className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleDelete}
                className="text-red-500 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
          {activity.description && (
            <p className="text-sm text-muted-foreground">{activity.description}</p>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Frequency */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Frecuencia</span>
              <span className="font-medium">{activity.frequencyText}</span>
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Calendar className="h-3 w-3" />
              <span>Días seleccionados: {activity.frequency.length}</span>
            </div>
          </div>

          {/* This Week Progress */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Esta semana</span>
              <span className="font-medium">
                {activity.thisWeekCompletions}/{activity.thisWeekTarget}
              </span>
            </div>
            <Progress value={activity.weekProgress} className="h-2" />
            <div className="text-xs text-muted-foreground text-center">
              {activity.weekProgress}% completado
            </div>
          </div>

          {/* Total Stats */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="text-center">
              <div className="font-medium">{activity.totalWeeks}</div>
              <div className="text-xs text-muted-foreground">semanas</div>
            </div>
            <div className="text-center">
              <div className="font-medium">{activity.totalTimes}</div>
              <div className="text-xs text-muted-foreground">veces</div>
            </div>
          </div>

          {/* Today's Status */}
          <div className="flex items-center space-x-2 text-sm">
            <div className={`w-2 h-2 rounded-full ${
              activity.isCompletedToday ? "bg-green-500" : "bg-gray-400"
            }`} />
            <span className="text-muted-foreground">
              {activity.isCompletedToday ? "Completado hoy" : "Pendiente hoy"}
            </span>
          </div>

          {/* Quick Action Button */}
          <Button
            onClick={handleToggleCompletion}
            className="w-full"
            variant={activity.isCompletedToday ? "outline" : "default"}
          >
            {activity.isCompletedToday ? (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                Completado
              </>
            ) : (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                Marcar completado
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {showEditModal && (
        <EditActivityModal
          activity={activity}
          onClose={() => setShowEditModal(false)}
          onUpdate={onUpdate}
        />
      )}
    </>
  );
}
