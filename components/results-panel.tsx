"use client";

import { format, formatDistanceStrict } from "date-fns";
import { de } from "date-fns/locale";
import { useEffect, useState } from "react";
import { DrinkEntry, SimulationResult, UserProfile } from "@/lib/types";
import { Card, CardDescription, CardHeader, CardTitle } from "./ui/card";

interface ResultsPanelProps {
  drinks: DrinkEntry[];
  profile: UserProfile;
  simulation: SimulationResult;
}

export const ResultsPanel = ({ drinks, profile, simulation }: ResultsPanelProps) => {
  const [countdown, setCountdown] = useState<string>("--");

  useEffect(() => {
    if (!simulation.estimatedZeroTime) {
      setCountdown("--");
      return;
    }
    const interval = setInterval(() => {
      const target = new Date(simulation.estimatedZeroTime as string);
      const now = new Date();
      if (target.getTime() <= now.getTime()) {
        setCountdown("Bereit (Schätzung)");
      } else {
        const diff = Math.max(0, Math.round((target.getTime() - now.getTime()) / 1000));
        const hours = Math.floor(diff / 3600);
        const minutes = Math.floor((diff % 3600) / 60);
        const seconds = diff % 60;
        setCountdown(
          `${hours.toString().padStart(2, "0")}:${minutes
            .toString()
            .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`
        );
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [simulation.estimatedZeroTime]);

  const readyTime = simulation.estimatedZeroTime
    ? format(new Date(simulation.estimatedZeroTime), "HH:mm") + " Uhr, " + format(new Date(simulation.estimatedZeroTime), "dd.MM.yyyy")
    : "—";

  const totalGrams = drinks.reduce(
    (acc, drink) => acc + drink.volumeMl * (drink.abvPercent / 100) * 0.789,
    0
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Schätzung</CardTitle>
        <CardDescription>
          Keine medizinische Beratung, Muddi!
        </CardDescription>
      </CardHeader>

      {/* Main countdown display */}
      <div className="rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 p-6 text-white shadow-lg mb-4">
        <p className="text-xs uppercase tracking-wide text-white/70 mb-1">Wieder okay um (ca.)</p>
        <p className="text-4xl font-bold">{readyTime}</p>
        <div className="mt-4 flex items-baseline gap-2">
          <span className="text-xs uppercase tracking-wide text-white/70">Countdown:</span>
          <span className="text-3xl font-mono font-semibold tracking-tight">{countdown}</span>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl bg-white p-4 shadow-inner">
          <p className="text-xs uppercase tracking-wide text-slate-500">Aktueller BAC (geschätzt)</p>
          <p className="text-3xl font-semibold text-slate-900 mt-1">{simulation.currentBac.toFixed(3)} %</p>
          {simulation.estimatedZeroTime && simulation.currentBac > 0 && (
            <p className="text-sm text-slate-600">
              Noch ca.{" "}
              {formatDistanceStrict(new Date(), new Date(simulation.estimatedZeroTime), {
                unit: "minute",
                locale: de
              })}
            </p>
          )}
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-inner">
          <p className="text-xs uppercase tracking-wide text-slate-500">Ethanol heute</p>
          <p className="text-3xl font-semibold text-slate-900 mt-1">{totalGrams.toFixed(1)} g</p>
          <p className="text-sm text-slate-600">
            {drinks.length} {drinks.length === 1 ? "Drink" : "Drinks"}
          </p>
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-500">
        Simulation: Widmark-Modell (r={profile.widmarkR.toFixed(2)}, Abbau {profile.metabolismRate.toFixed(3)}%/h, 
        Aufnahme {profile.absorptionMinutes} Min).
      </p>
    </Card>
  );
};

