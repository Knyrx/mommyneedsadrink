export type SexAtBirth = "female" | "male" | "intersex" | "prefer_not";

export type DrinkCategory =
  | "beer"
  | "wine"
  | "cocktail"
  | "spirit"
  | "mixed"
  | "other"
  | "cider";

export type BodyWaterConstant = number;

export interface UserProfile {
  weightKg: number;
  heightCm?: number;
  sexAtBirth: SexAtBirth;
  metabolismRate: number; // BAC% eliminated per hour
  standardDrinkGrams: number;
  widmarkR: BodyWaterConstant;
  absorptionMinutes: number;
  timezone?: string;
}

export interface DrinkDefinition {
  id: string;
  name: string;
  category: DrinkCategory | string;
  abvPercent: number;
  defaultServingMl: number;
  imageUrl?: string;
  source?: string;
}

export interface DrinkEntry {
  id: string;
  name: string;
  category: DrinkCategory | string;
  abvPercent: number;
  volumeMl: number;
  intakeTime: string; // ISO string
  imageUrl?: string;
  sourceId?: string;
}

export interface TimelinePoint {
  time: string; // ISO string
  bac: number; // percentage (e.g., 0.04 for 0.04%)
}

export interface SimulationResult {
  timeline: TimelinePoint[];
  estimatedZeroTime?: string;
  currentBac: number;
}

