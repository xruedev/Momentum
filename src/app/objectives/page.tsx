"use client";

import { useSession } from "@/lib/auth-client";
import { UserProfile } from "@/components/auth/user-profile";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ObjectiveCard } from "@/components/objective-card";
import { CreateObjectiveModal } from "@/components/create-objective-modal";
import { ObjectivesData } from "@/lib/types";
import { Lock, Plus, Target, Calendar, Clock, TrendingUp } from "lucide-react";
import { useState, useEffect } from "react";

export default function ObjectivesPage() {
  const { data: session, isPending } = useSession();
  const [objectivesData, setObjectivesData] = useState<ObjectivesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const fetchObjectivesData = async () => {
    try {
      const response = await fetch("/api/objectives");
      if (response.ok) {
        const data = await response.json();
        setObjectivesData(data);
      }
    } catch (error) {
      console.error("Error fetching objectives data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session) {
      fetchObjectivesData();
    }
  }, [session]);

  if (isPending || loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Cargando...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto text-center">
          <div className="mb-8">
            <Lock className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h1 className="text-2xl font-bold mb-2">Acceso requerido</h1>
            <p className="text-muted-foreground mb-6">
              Necesitas iniciar sesión para acceder a los objetivos
            </p>
          </div>
          <UserProfile />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Objetivos</h1>
          <p className="text-muted-foreground">
            Gestiona tus objetivos basados en horas con fechas de finalización
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Nuevo objetivo
        </Button>
      </div>

      {/* Summary Cards */}
      {objectivesData && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total objetivos</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{objectivesData.totalObjectives}</div>
              <p className="text-xs text-muted-foreground">
                objetivos activos
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Progreso global</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {objectivesData.totalHoursPlanned > 0 
                  ? Math.round((objectivesData.totalHoursCompleted / objectivesData.totalHoursPlanned) * 100)
                  : 0}%
              </div>
              <p className="text-xs text-muted-foreground">
                {objectivesData.totalHoursCompleted.toFixed(1)}h / {objectivesData.totalHoursPlanned.toFixed(1)}h
              </p>
              <Progress 
                value={objectivesData.totalHoursPlanned > 0 
                  ? (objectivesData.totalHoursCompleted / objectivesData.totalHoursPlanned) * 100
                  : 0
                } 
                className="mt-2" 
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Horas completadas</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{objectivesData.totalHoursCompleted.toFixed(1)}h</div>
              <p className="text-xs text-muted-foreground">
                tiempo total invertido
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Objetivos hoy</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{objectivesData.objectivesPlannedToday}</div>
              <p className="text-xs text-muted-foreground">
                {objectivesData.objectivesCompletedToday} completados
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Objectives Grid */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Mis objetivos</h2>
        {objectivesData && objectivesData.objectives.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {objectivesData.objectives.map((objective) => (
              <ObjectiveCard
                key={objective.id}
                objective={objective}
                onUpdate={fetchObjectivesData}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-muted-foreground mb-4">
              <Target className="h-12 w-12 mx-auto mb-4" />
              <p className="text-lg font-medium">No hay objetivos</p>
              <p className="text-sm">Crea tu primer objetivo para comenzar a hacer seguimiento</p>
            </div>
            <Button onClick={() => setShowCreateModal(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Crear primer objetivo
            </Button>
          </div>
        )}
      </div>

      <CreateObjectiveModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onUpdate={fetchObjectivesData}
      />
    </div>
  );
}
