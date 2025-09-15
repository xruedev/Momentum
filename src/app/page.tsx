"use client";

import { useSession } from "@/lib/auth-client";
import { UserProfile } from "@/components/auth/user-profile";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { DailyObjectiveCard } from "@/components/daily-objective-card";
import { DailyActivityCard } from "@/components/daily-activity-card";
import { HomeData } from "@/lib/types";
import { Lock, Target, Calendar, Clock, BarChart3 } from "lucide-react";
import { useState, useEffect } from "react";
import { formatDate } from "@/lib/date-utils";

export default function Home() {
  const { data: session, isPending } = useSession();
  const [homeData, setHomeData] = useState<HomeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"daily" | "weekly">("daily");

  const fetchHomeData = async () => {
    try {
      const response = await fetch("/api/home");
      if (response.ok) {
        const data = await response.json();
        setHomeData(data);
      }
    } catch (error) {
      console.error("Error fetching home data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session) {
      fetchHomeData();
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
              Necesitas iniciar sesión para acceder al dashboard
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
          <h1 className="text-3xl font-bold">Inicio</h1>
          <p className="text-muted-foreground">
            {homeData ? formatDate(new Date(homeData.date)) : "Cargando..."}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={view === "daily" ? "default" : "outline"}
            size="sm"
            onClick={() => setView("daily")}
          >
            Diario
          </Button>
          <Button
            variant={view === "weekly" ? "default" : "outline"}
            size="sm"
            onClick={() => setView("weekly")}
          >
            Semanal
          </Button>
        </div>
      </div>

      {view === "daily" ? (
        <>
          {/* Daily Summary Cards */}
          {homeData && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Progreso de hoy</CardTitle>
                  <Target className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{homeData.todayProgress}%</div>
                  <p className="text-xs text-muted-foreground">
                    {homeData.todayTotalHours.toFixed(1)}h / {homeData.todayPlannedHours.toFixed(1)}h
                  </p>
                  <Progress value={homeData.todayProgress} className="mt-2" />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Tareas de hoy</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{homeData.todayCompletedTasks}/{homeData.todayTotalTasks}</div>
                  <p className="text-xs text-muted-foreground">
                    {homeData.dayType === "laborable" ? "Día laborable" : "Día festivo"}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Tiempo total</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{homeData.todayTotalHours.toFixed(1)}h</div>
                  <p className="text-xs text-muted-foreground">
                    de {homeData.todayPlannedHours.toFixed(1)}h planificadas
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Daily Objectives and Activities */}
          <div className="space-y-6">
            {/* Objectives */}
            {homeData && homeData.objectives.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold">Objetivos de hoy</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {homeData.objectives.map((objective) => (
                    <DailyObjectiveCard
                      key={objective.id}
                      objective={objective}
                      onUpdate={fetchHomeData}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Activities */}
            {homeData && homeData.activities.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold">Actividades de hoy</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {homeData.activities.map((activity) => (
                    <DailyActivityCard
                      key={activity.id}
                      activity={activity}
                      onUpdate={fetchHomeData}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Empty State */}
            {homeData && homeData.objectives.length === 0 && homeData.activities.length === 0 && (
              <div className="text-center py-12">
                <div className="text-muted-foreground mb-4">
                  <Target className="h-12 w-12 mx-auto mb-4" />
                  <p className="text-lg font-medium">No hay objetivos o actividades</p>
                  <p className="text-sm">Crea algunos objetivos y actividades para comenzar</p>
                </div>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="text-center py-12">
          <div className="text-muted-foreground mb-4">
            <BarChart3 className="h-12 w-12 mx-auto mb-4" />
            <p className="text-lg font-medium">Vista semanal</p>
            <p className="text-sm">Esta funcionalidad estará disponible próximamente</p>
          </div>
        </div>
      )}
    </div>
  );
}
