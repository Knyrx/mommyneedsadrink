"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { searchDrinks } from "@/lib/drinks";
import { gramsOfAlcohol } from "@/lib/calculations";
import { DrinkDefinition, DrinkEntry } from "@/lib/types";
import { Button } from "./ui/button";
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select } from "./ui/select";

const drinkSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2),
  category: z.string().min(2),
  abvPercent: z.coerce.number().min(0).max(80),
  volumeMl: z.coerce.number().min(5).max(2000),
  intakeTime: z.string(),
  imageUrl: z
    .union([z.string().url({ message: "Must be a valid URL" }), z.literal(""), z.undefined()])
    .optional(),
  sourceId: z.string().optional()
});

type DrinkFormValues = z.infer<typeof drinkSchema>;

interface AddDrinkDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (drink: DrinkEntry) => void;
  drinkOptions: DrinkDefinition[];
  initialDrink?: DrinkEntry | null;
  imageCache: Record<string, string>;
  onUpdateImageCache: (updated: Record<string, string>) => void;
}

export const AddDrinkDialog = ({
  open,
  onClose,
  onSave,
  drinkOptions,
  initialDrink,
  imageCache,
  onUpdateImageCache
}: AddDrinkDialogProps) => {
  const [search, setSearch] = useState("");
  const [selectedOption, setSelectedOption] = useState<DrinkDefinition | null>(null);
  const [fetchingImage, setFetchingImage] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);

  const form = useForm<DrinkFormValues>({
    resolver: zodResolver(drinkSchema),
    defaultValues: {
      name: "",
      category: "other",
      abvPercent: 12,
      volumeMl: 150,
      intakeTime: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
      imageUrl: "",
      sourceId: undefined
    }
  });

  useEffect(() => {
    if (initialDrink) {
      form.reset({
        ...initialDrink,
        intakeTime: format(new Date(initialDrink.intakeTime), "yyyy-MM-dd'T'HH:mm")
      });
      setSelectedOption(null);
    } else {
      form.reset({
        name: "",
        category: "other",
        abvPercent: 12,
        volumeMl: 150,
        intakeTime: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
        imageUrl: "",
        sourceId: undefined
      });
      setSelectedOption(null);
    }
  }, [initialDrink, form]);

  const filteredOptions = useMemo(
    () => searchDrinks(drinkOptions, search),
    [drinkOptions, search]
  );

  const grams = gramsOfAlcohol(
    Number(form.watch("volumeMl") || 0),
    Number(form.watch("abvPercent") || 0)
  );

  const handleSelect = (option: DrinkDefinition) => {
    setSelectedOption(option);
    form.setValue("name", option.name);
    form.setValue("category", option.category);
    form.setValue("abvPercent", option.abvPercent);
    form.setValue("volumeMl", option.defaultServingMl);
    form.setValue("sourceId", option.id);
    const imageFromCache = imageCache[option.name];
    form.setValue("imageUrl", option.imageUrl || imageFromCache || "");
  };

  const generateId = () =>
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `drink_${Math.random().toString(36).slice(2)}`;

  const submit = (values: DrinkFormValues) => {
    const id = values.id || generateId();
    const intakeTimeIso = new Date(values.intakeTime).toISOString();
    onSave({
      ...values,
      id,
      intakeTime: intakeTimeIso,
      imageUrl: values.imageUrl || undefined
    });
    onClose();
  };

  const fetchCocktailImage = async () => {
    const apiKey = process.env.NEXT_PUBLIC_COCKTAILDB_API_KEY || "1";
    if (!apiKey) {
      setImageError("No API key configured.");
      return;
    }
    setImageError(null);
    setFetchingImage(true);
    try {
      const name = form.getValues("name");
      const response = await fetch(
        `https://www.thecocktaildb.com/api/json/v1/${apiKey}/search.php?s=${encodeURIComponent(
          name
        )}`
      );
      const data = await response.json();
      const url = data?.drinks?.[0]?.strDrinkThumb;
      if (url) {
        form.setValue("imageUrl", url);
        onUpdateImageCache({ ...imageCache, [name]: url });
      } else {
        setImageError("Kein Bild für diesen Cocktail gefunden.");
      }
    } catch (err) {
      console.error(err);
      setImageError("Bild konnte gerade nicht geladen werden.");
    } finally {
      setFetchingImage(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogHeader>
        <DialogTitle>{initialDrink ? "Drink bearbeiten" : "Drink hinzufügen"}</DialogTitle>
        <DialogDescription>
          Finde gängige Drinks oder gib eigene ein. Zeiten nutzen deine lokale Zeitzone.
        </DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Input
              placeholder="Suche Bier, Wein, Cocktails..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Button variant="ghost" type="button" onClick={() => setSearch("")}>
              Löschen
            </Button>
          </div>
          <div className="max-h-96 overflow-y-auto space-y-2 pr-1">
            {!drinkOptions.length && (
              <p className="text-sm text-slate-500">Lade Drinks...</p>
            )}
            {drinkOptions.length > 0 &&
              filteredOptions.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => handleSelect(option)}
                  className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2 text-left transition hover:border-slate-400 ${
                    selectedOption?.id === option.id
                      ? "border-slate-900 bg-slate-50"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  {option.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={option.imageUrl}
                      alt={option.name}
                      className="h-12 w-12 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="h-12 w-12 rounded-lg bg-slate-100" />
                  )}
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{option.name}</p>
                    <p className="text-xs text-slate-600">
                      {option.abvPercent}% · {option.defaultServingMl} ml
                    </p>
                  </div>
                </button>
              ))}
            {drinkOptions.length > 0 && !filteredOptions.length && (
              <p className="text-sm text-slate-500">Keine Treffer. Probiere einen eigenen Drink.</p>
            )}
          </div>
        </div>
        <form className="space-y-3" onSubmit={form.handleSubmit(submit)}>
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" {...form.register("name")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="category">Kategorie</Label>
            <Select id="category" {...form.register("category")}>
              <option value="beer">Bier</option>
              <option value="wine">Wein</option>
              <option value="cocktail">Cocktail</option>
              <option value="spirit">Spirituose</option>
              <option value="mixed">Longdrink</option>
              <option value="cider">Cider</option>
              <option value="other">Andere</option>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="abv">Vol.-% (ABV)</Label>
              <Input
                id="abv"
                type="number"
                step="0.1"
                {...form.register("abvPercent", { valueAsNumber: true })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="volume">Menge (ml)</Label>
              <Input
                id="volume"
                type="number"
                step="1"
                {...form.register("volumeMl", { valueAsNumber: true })}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="time">Zeitpunkt</Label>
            <div className="flex gap-2">
              <Input id="time" type="datetime-local" {...form.register("intakeTime")} />
              <Button
                type="button"
                variant="secondary"
                onClick={() =>
                  form.setValue("intakeTime", format(new Date(), "yyyy-MM-dd'T'HH:mm"))
                }
              >
                Jetzt
              </Button>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="imageUrl">Bild-URL (optional)</Label>
            <Input id="imageUrl" placeholder="https://..." {...form.register("imageUrl")} />
            {form.watch("category") === "cocktail" && !form.watch("imageUrl") && (
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={fetchCocktailImage}
                  disabled={fetchingImage}
                >
                  {fetchingImage ? "Lade..." : "Bild von TheCocktailDB holen"}
                </Button>
                <span className="text-slate-500">
                  Nutzt API-Key {process.env.NEXT_PUBLIC_COCKTAILDB_API_KEY || "1"}.
                </span>
              </div>
            )}
            {imageError && <p className="text-xs text-amber-600">{imageError}</p>}
          </div>
          <div className="rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-700">
            Geschätzter reiner Alkohol: <strong>{grams.toFixed(1)} g</strong>
          </div>
          <div className="flex items-center justify-between gap-3">
            <Button type="button" variant="ghost" onClick={onClose}>
              Abbrechen
            </Button>
            <Button type="submit">{initialDrink ? "Speichern" : "Hinzufügen"}</Button>
          </div>
        </form>
      </div>
    </Dialog>
  );
};

