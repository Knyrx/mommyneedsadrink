import { UserProfile } from "./types";

export const STORAGE_KEYS = {
  profile: "milkwait_profile",
  drinks: "milkwait_drinks",
  drinkImages: "milkwait_drink_images"
};

export const DEFAULT_PROFILE: UserProfile = {
  weightKg: 70,
  sexAtBirth: "female",
  heightCm: undefined,
  metabolismRate: 0.015,
  standardDrinkGrams: 12,
  widmarkR: 0.55,
  absorptionMinutes: 45,
  timezone:
    typeof Intl !== "undefined"
      ? Intl.DateTimeFormat().resolvedOptions().timeZone
      : undefined
};

export const WIDMARK_DEFAULT_BY_SEX: Record<string, number> = {
  female: 0.55,
  male: 0.68,
  intersex: 0.6,
  prefer_not: 0.6
};

export const ABSORPTION_RANGE = { min: 30, max: 90 };
export const WIDMARK_RANGE = { min: 0.5, max: 0.75 };
export const METABOLISM_RANGE = { min: 0.01, max: 0.02 };

