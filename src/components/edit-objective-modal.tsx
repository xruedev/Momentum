"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { Objective } from "@/lib/types";
import { calculateWeeklyHours, calculateTotalHours } from "@/lib/objective-utils";

interface EditObjectiveModalProps {
  objective: Objective;
  onClose: () => void;
  onUpdate: () => void;
}

export function EditObjectiveModal({ objective, onClose, onUpdate }: EditObjectiveModalProps) {
  const [name, setName] = useState(objective.name);
  const [description, setDescription] = useState(objective.description || "");
  const [laborableHours, setLaborableHours] = useState(objective.laborableHours.toString());
  const [festivoHours, setFestivoHours] = useState(objective.festivoHours.toString());
  const [endDate, setEndDate] = useState(objective.endDate);
  const [isLoading, setIsLoading] = useState(false);

  // Calculate derived values
  const laborableHoursNum = parseFloat(laborableHours || "0");
  const festivoHoursNum = parseFloat(festivoHours || "0");
  const weeklyHours = calculateWeeklyHours(laborableHoursNum, festivoHoursNum);
  const totalHours = endDate ? calculateTotalHours(laborableHoursNum, festivoHoursNum, endDate) : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim() || !laborableHours || !festivoHours || !endDate) {
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`/api/objectives/${objective.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || null,
          laborableHours: laborableHoursNum,
          festivoHours: festivoHoursNum,
          endDate,
        }),
      });

      if (response.ok) {
        onUpdate();
        onClose();
      }
    } catch (error) {
      console.error("Error updating objective:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Editar objetivo - {objective.name}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nombre</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nombre del objetivo"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descripción (opcional)</Label>
            <Input
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descripción del objetivo"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="laborableHours">Horas laborables</Label>
              <Input
                id="laborableHours"
                type="number"
                min="0"
                step="0.5"
                value={laborableHours}
                onChange={(e) => setLaborableHours(e.target.value)}
                placeholder="2"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="festivoHours">Horas festivas</Label>
              <Input
                id="festivoHours"
                type="number"
                min="0"
                step="0.5"
                value={festivoHours}
                onChange={(e) => setFestivoHours(e.target.value)}
                placeholder="4"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="endDate">Fecha de finalización</Label>
            <Input
              id="endDate"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              required
            />
          </div>

          {/* Calculated values display */}
          <div className="p-4 bg-muted rounded-lg space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Horas semanales:</span>
              <span className="font-medium">{weeklyHours}h</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Horas totales:</span>
              <span className="font-medium">{totalHours}h</span>
            </div>
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading || !name.trim()}>
              {isLoading ? "Guardando..." : "Guardar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
