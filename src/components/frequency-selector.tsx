"use client";

import { Button } from "@/components/ui/button";

interface FrequencySelectorProps {
  value: number[];
  onChange: (value: number[]) => void;
}

const dayNames = ['Dom', 'Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab'];

export function FrequencySelector({ value, onChange }: FrequencySelectorProps) {
  const toggleDay = (day: number) => {
    if (value.includes(day)) {
      onChange(value.filter(d => d !== day));
    } else {
      onChange([...value, day].sort((a, b) => a - b));
    }
  };

  return (
    <div className="flex gap-2 flex-wrap">
      {dayNames.map((dayName, index) => (
        <Button
          key={index}
          type="button"
          variant={value.includes(index) ? "default" : "outline"}
          size="sm"
          onClick={() => toggleDay(index)}
          className="min-w-[40px]"
        >
          {dayName}
        </Button>
      ))}
    </div>
  );
}
