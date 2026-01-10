import Papa from "papaparse";
import { DrinkDefinition } from "./types";

let cachedDrinks: DrinkDefinition[] | null = null;
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const normalizeNumber = (value: string) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

export const loadDrinkDefinitions = async (): Promise<DrinkDefinition[]> => {
  if (cachedDrinks) return cachedDrinks;

  const csvUrl = `${basePath}/drinks.csv`;
  const response = await fetch(csvUrl);
  const csvText = await response.text();
  const parsed = Papa.parse(csvText.trim(), {
    header: true,
    skipEmptyLines: true
  });

  const drinks: DrinkDefinition[] = (parsed.data as Papa.ParseResult<DrinkDefinition>["data"]).map(
    (row) => ({
      id: String(row.id || "").trim(),
      name: String(row.name || "").trim(),
      category: row.category || "other",
      abvPercent: normalizeNumber(String((row as any).abv_percent ?? row.abvPercent)),
      defaultServingMl: normalizeNumber(
        String((row as any).default_serving_ml ?? row.defaultServingMl)
      ),
      imageUrl: (row as any).image_url || row.imageUrl || undefined,
      source: (row as any).source || undefined
    })
  );

  cachedDrinks = drinks;
  return drinks;
};

export const searchDrinks = (
  drinks: DrinkDefinition[],
  term: string,
  category?: string
) => {
  const normalized = term.toLowerCase();
  return drinks.filter((drink) => {
    const matchesTerm =
      !normalized ||
      drink.name.toLowerCase().includes(normalized) ||
      (drink.category || "").toLowerCase().includes(normalized);
    const matchesCategory = !category || drink.category === category;
    return matchesTerm && matchesCategory;
  });
};

