"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FrequencySelector } from "@/components/frequency-selector";
import { useState } from "react";

interface CreateActivityModalProps {
  open: boolean;
  onClose: () => void;
  onUpdate: () => void;
}

export function CreateActivityModal({ open, onClose, onUpdate }: CreateActivityModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [frequency, setFrequency] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim() || frequency.length === 0) {
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/activities", {
        method: "POST",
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
        // Reset form
        setName("");
        setDescription("");
        setFrequency([]);
      }
    } catch (error) {
      console.error("Error creating activity:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Crear nueva actividad</DialogTitle>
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
              {isLoading ? "Creando..." : "Crear actividad"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
