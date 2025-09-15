"use client";

import { useSession } from "@/lib/auth-client";
import { UserProfile } from "@/components/auth/user-profile";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ActivityCard } from "@/components/activity-card";
import { CreateActivityModal } from "@/components/create-activity-modal";
import { ActivitiesData } from "@/lib/types";
import { Lock, Plus, Target, Calendar, Clock, TrendingUp } from "lucide-react";
import { useState, useEffect } from "react";

export default function ActivitiesPage() {
  const { data: session, isPending } = useSession();
  const [activitiesData, setActivitiesData] = useState<ActivitiesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const fetchActivitiesData = async () => {
    try {
      const response = await fetch("/api/activities");
      if (response.ok) {
        const data = await response.json();
        setActivitiesData(data);
      }
    } catch (error) {
      console.error("Error fetching activities data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session) {
      fetchActivitiesData();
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
              Necesitas iniciar sesión para acceder a las actividades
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
          <h1 className="text-3xl font-bold">Actividades</h1>
          <p className="text-muted-foreground">
            Gestiona tus actividades basadas en frecuencia y hábitos
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Nueva actividad
        </Button>
      </div>

      {/* Summary Cards */}
      {activitiesData && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total actividades</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activitiesData.totalActivities}</div>
              <p className="text-xs text-muted-foreground">
                actividades activas
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Semanas totales</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activitiesData.totalWeeks}</div>
              <p className="text-xs text-muted-foreground">
                semanas de seguimiento
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completadas</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activitiesData.totalTimes}</div>
              <p className="text-xs text-muted-foreground">
                veces completadas
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completadas hoy</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activitiesData.activitiesCompletedToday}</div>
              <p className="text-xs text-muted-foreground">
                de {activitiesData.activitiesPlannedToday} planificadas
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Activities Grid */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Mis actividades</h2>
        {activitiesData && activitiesData.activities.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activitiesData.activities.map((activity) => (
              <ActivityCard
                key={activity.id}
                activity={activity}
                onUpdate={fetchActivitiesData}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-muted-foreground mb-4">
              <Target className="h-12 w-12 mx-auto mb-4" />
              <p className="text-lg font-medium">No hay actividades</p>
              <p className="text-sm">Crea tu primera actividad para comenzar a hacer seguimiento</p>
            </div>
            <Button onClick={() => setShowCreateModal(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Crear primera actividad
            </Button>
          </div>
        )}
      </div>

      <CreateActivityModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onUpdate={fetchActivitiesData}
      />
    </div>
  );
}
