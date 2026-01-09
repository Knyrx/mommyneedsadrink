"use client";

import { format } from "date-fns";
import { Pencil, Trash2 } from "lucide-react";
import { gramsOfAlcohol } from "@/lib/calculations";
import { DrinkEntry } from "@/lib/types";
import { Button } from "./ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "./ui/card";

interface DrinkTimelineProps {
  drinks: DrinkEntry[];
  onEdit: (drink: DrinkEntry) => void;
  onDelete: (id: string) => void;
}

export const DrinkTimeline = ({ drinks, onEdit, onDelete }: DrinkTimelineProps) => {
  const sorted = [...drinks].sort((a, b) => a.intakeTime.localeCompare(b.intakeTime));
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Heutige Drinks</CardTitle>
          <CardDescription>Hinzufügen, bearbeiten oder löschen. Lokal gespeichert.</CardDescription>
        </div>
      </CardHeader>
      {!sorted.length && (
        <p className="text-sm text-slate-600">Noch keine Drinks erfasst. Füge den ersten hinzu.</p>
      )}
      <div className="space-y-3">
        {sorted.map((drink) => {
          const grams = gramsOfAlcohol(drink.volumeMl, drink.abvPercent);
          return (
            <div
              key={drink.id}
              className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm md:flex-row md:items-center md:justify-between"
            >
              <div className="flex items-center gap-3">
                {drink.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={drink.imageUrl}
                    alt={drink.name}
                    className="h-12 w-12 rounded-lg object-cover"
                  />
                ) : (
                  <div className="h-12 w-12 rounded-lg bg-slate-100" />
                )}
                <div>
                  <p className="text-sm font-semibold text-slate-900">{drink.name}</p>
                  <p className="text-xs text-slate-600">
                    {format(new Date(drink.intakeTime), "HH:mm, MMM d")} · {drink.volumeMl} ml ·{" "}
                    {drink.abvPercent}% ABV · {grams.toFixed(1)} g ethanol
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => onEdit(drink)}>
                  <Pencil className="mr-1 h-4 w-4" /> Bearbeiten
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDelete(drink.id)}
                  className="text-rose-600"
                >
                  <Trash2 className="mr-1 h-4 w-4" /> Löschen
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

