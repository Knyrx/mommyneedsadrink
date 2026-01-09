"use client";

import { format } from "date-fns";
import { clsx } from "clsx";
import { PlusCircle, PanelLeftClose, PanelLeftOpen, UserCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AddDrinkDialog } from "@/components/add-drink-dialog";
import { BacChart } from "@/components/bac-chart";
import { DrinkTimeline } from "@/components/drink-timeline";
import { ProfileCard } from "@/components/profile-card";
import { ResultsPanel } from "@/components/results-panel";
import { Button } from "@/components/ui/button";
import { DEFAULT_PROFILE, STORAGE_KEYS, WIDMARK_DEFAULT_BY_SEX } from "@/lib/constants";
import { loadDrinkDefinitions } from "@/lib/drinks";
import { simulateBac } from "@/lib/calculations";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { DrinkDefinition, DrinkEntry, UserProfile } from "@/lib/types";

export default function Home() {
  const [profile, setProfile] = useLocalStorage<UserProfile>(
    STORAGE_KEYS.profile,
    DEFAULT_PROFILE
  );
  const [drinks, setDrinks] = useLocalStorage<DrinkEntry[]>(STORAGE_KEYS.drinks, []);
  const [drinkOptions, setDrinkOptions] = useState<DrinkDefinition[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingDrink, setEditingDrink] = useState<DrinkEntry | null>(null);
  const [imageCache, setImageCache] = useLocalStorage<Record<string, string>>(
    STORAGE_KEYS.drinkImages,
    {}
  );
  const [profileOpen, setProfileOpen] = useState(true);

  useEffect(() => {
    loadDrinkDefinitions()
      .then(setDrinkOptions)
      .catch((err) => console.error("Unable to load drinks.csv", err));
  }, []);

  const simulation = useMemo(
    () => simulateBac(drinks, profile),
    [drinks, profile]
  );

  const handleSaveProfile = (next: UserProfile) => {
    // If Widmark r not manually changed, default to sex-based value
    const widmarkDefault = WIDMARK_DEFAULT_BY_SEX[next.sexAtBirth] ?? next.widmarkR;
    
    // We update only if there's a real change in values we care about
    setProfile((prev) => {
        // Compare values, not object references
        if (
            prev.weightKg === next.weightKg &&
            prev.heightCm === next.heightCm &&
            prev.sexAtBirth === next.sexAtBirth &&
            prev.widmarkR === (next.widmarkR || widmarkDefault)
        ) {
            return prev;
        }
        return { ...next, widmarkR: next.widmarkR || widmarkDefault };
    });
  };

  const handleSaveDrink = (drink: DrinkEntry) => {
    setDrinks((prev) => {
      const exists = prev.find((d) => d.id === drink.id);
      if (exists) {
        return prev.map((d) => (d.id === drink.id ? drink : d));
      }
      return [...prev, drink];
    });
    setEditingDrink(null);
  };

  const handleDeleteDrink = (id: string) => {
    setDrinks((prev) => prev.filter((d) => d.id !== id));
  };

  const handleReset = () => {
    setDrinks([]);
    setEditingDrink(null);
  };

  const totalGrams = drinks.reduce(
    (acc, drink) => acc + drink.volumeMl * (drink.abvPercent / 100) * 0.789,
    0
  );

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8">
      <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium uppercase tracking-wide text-slate-500">
            Mommyneedsadrink
          </p>
          <h1 className="text-3xl font-semibold text-slate-900">Abklingzeit für Muttermilch</h1>
          <p className="text-sm text-slate-600">
            Schätzungen basierend auf deinem Profil.{" "}
           
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            onClick={() => {
              setEditingDrink(null);
              setDialogOpen(true);
            }}
          >
            <PlusCircle className="mr-2 h-5 w-5" /> Drink hinzufügen
          </Button>
          <Button variant="outline" onClick={handleReset}>
            Tag zurücksetzen
          </Button>
        </div>
      </header>

      <div className="flex flex-col md:flex-row md:items-start md:gap-6 relative">
        <aside
          className={clsx(
            "fixed inset-y-0 left-0 z-30 w-80 max-w-[90vw] bg-white/70 p-3 shadow-soft backdrop-blur-xl border-r border-white/50 transition-all duration-300 ease-in-out",
            // Mobile: transform off-screen
            "transform md:transform-none", 
            profileOpen ? "translate-x-0" : "-translate-x-full",
            // Desktop: static, but width transitions
            "md:static md:border md:border-white/50 md:rounded-2xl md:shadow-soft",
            // Desktop toggle logic: if closed, width becomes 0 and overflow hidden, padding 0
            !profileOpen && "md:w-0 md:p-0 md:border-none md:overflow-hidden md:opacity-0"
          )}
        >
          <div className="mb-2 flex items-center justify-between md:hidden">
            <p className="text-sm font-semibold text-slate-800">Profil</p>
            <Button size="sm" variant="ghost" onClick={() => setProfileOpen(false)}>
              Schließen
            </Button>
          </div>
          <div className={clsx("transition-opacity duration-200", !profileOpen && "md:opacity-0")}>
             <ProfileCard profile={profile} onSave={handleSaveProfile} />
          </div>
        </aside>
        
        {profileOpen && (
          <div
            className="fixed inset-0 z-20 bg-black/10 backdrop-blur-sm md:hidden"
            onClick={() => setProfileOpen(false)}
          />
        )}

        <div className="flex-1 flex flex-col gap-6 min-w-0 transition-all duration-300">
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => setProfileOpen(!profileOpen)}
              className="hidden md:flex text-slate-500 hover:text-slate-900"
              title={profileOpen ? "Profil einklappen" : "Profil anzeigen"}
            >
              {profileOpen ? <PanelLeftClose className="h-5 w-5" /> : <PanelLeftOpen className="h-5 w-5" />}
            </Button>
            <div className="md:hidden">
              <Button variant="ghost" size="icon" onClick={() => setProfileOpen(true)} className="text-slate-500 hover:text-slate-900">
                <UserCircle className="h-6 w-6" />
              </Button>
            </div>
          </div>

          <DrinkTimeline
            drinks={drinks}
            onEdit={(drink) => {
              setEditingDrink(drink);
              setDialogOpen(true);
            }}
            onDelete={handleDeleteDrink}
          />
          <ResultsPanel drinks={drinks} profile={profile} simulation={simulation} />

          <BacChart timeline={simulation.timeline} />

          <AddDrinkDialog
            open={dialogOpen}
            onClose={() => {
              setDialogOpen(false);
              setEditingDrink(null);
            }}
            onSave={handleSaveDrink}
            drinkOptions={drinkOptions}
            initialDrink={editingDrink}
            imageCache={imageCache}
            onUpdateImageCache={setImageCache}
          />
        </div>
      </div>
    </main>
  );
}

