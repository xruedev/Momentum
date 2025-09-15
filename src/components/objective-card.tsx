"use client";

import { Objective } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Clock, Calendar, Edit, Trash2 } from "lucide-react";
import { useState } from "react";
import { EditObjectiveModal } from "./edit-objective-modal";

interface ObjectiveCardProps {
  objective: Objective;
  onUpdate: () => void;
}

export function ObjectiveCard({ objective, onUpdate }: ObjectiveCardProps) {
  const [showEditModal, setShowEditModal] = useState(false);

  const handleDelete = async () => {
    if (!confirm("¿Estás seguro de que quieres eliminar este objetivo?")) {
      return;
    }

    try {
      const response = await fetch(`/api/objectives/${objective.id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        onUpdate();
      }
    } catch (error) {
      console.error("Error deleting objective:", error);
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
    <>
      <Card className="w-full">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold">{objective.name}</CardTitle>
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
          {objective.description && (
            <p className="text-sm text-muted-foreground">{objective.description}</p>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Hours Configuration */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Configuración semanal</span>
              <span className="font-medium">{objective.weeklyHours}h/semana</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                <span>Laborables: {objective.laborableHours}h</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                <span>Festivos: {objective.festivoHours}h</span>
              </div>
            </div>
          </div>

          {/* Total Hours */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Horas totales</span>
              <span className="font-medium">{objective.totalHours}h</span>
            </div>
            <div className="text-xs text-muted-foreground">
              Fecha fin: {formatDate(objective.endDate)}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Progreso</span>
              <span className="font-medium">0%</span>
            </div>
            <Progress value={0} className="h-2" />
            <div className="text-xs text-muted-foreground text-center">
              0h / {objective.totalHours}h completadas
            </div>
          </div>

          {/* Status indicator */}
          <div className="flex items-center space-x-2 text-sm">
            <div className="w-2 h-2 rounded-full bg-gray-400" />
            <span className="text-muted-foreground">Sin progreso</span>
          </div>
        </CardContent>
      </Card>

      {showEditModal && (
        <EditObjectiveModal
          objective={objective}
          onClose={() => setShowEditModal(false)}
          onUpdate={onUpdate}
        />
      )}
    </>
  );
}
