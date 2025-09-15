"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FrequencySelector } from "@/components/frequency-selector";
import { ActivityWithProgress } from "@/lib/types";
import { useState } from "react";

interface EditActivityModalProps {
  activity: ActivityWithProgress;
  onClose: () => void;
  onUpdate: () => void;
}

export function EditActivityModal({ activity, onClose, onUpdate }: EditActivityModalProps) {
  const [name, setName] = useState(activity.name);
  const [description, setDescription] = useState(activity.description || "");
  const [frequency, setFrequency] = useState(activity.frequency);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim() || frequency.length === 0) {
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`/api/activities/${activity.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || null,
          frequency,
        }),
      });

      if (response.ok) {
        onUpdate();
        onClose();
      }
    } catch (error) {
      console.error("Error updating activity:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Editar actividad - {activity.name}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nombre</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nombre de la actividad"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descripción (opcional)</Label>
            <Input
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descripción de la actividad"
            />
          </div>

          <div className="space-y-2">
            <Label>Frecuencia</Label>
            <FrequencySelector
              value={frequency}
              onChange={setFrequency}
            />
            <p className="text-xs text-muted-foreground">
              Selecciona los días de la semana en que realizarás esta actividad
            </p>
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading || !name.trim() || frequency.length === 0}>
              {isLoading ? "Guardando..." : "Guardar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
