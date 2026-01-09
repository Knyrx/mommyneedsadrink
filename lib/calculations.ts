import {
  addMinutes,
  differenceInMinutes,
  isAfter,
  isBefore,
  parseISO
} from "date-fns";
import { DEFAULT_PROFILE } from "./constants";
import { DrinkEntry, SimulationResult, TimelinePoint, UserProfile } from "./types";

const ETHANOL_DENSITY = 0.789; // g/ml
const ZERO_TOLERANCE = 0.005; // %BAC

export const gramsOfAlcohol = (volumeMl: number, abvPercent: number) =>
  volumeMl * (abvPercent / 100) * ETHANOL_DENSITY;

export const ruleOfThumbWaitMinutes = (
  drinks: DrinkEntry[],
  standardDrinkGrams: number
) => {
  const totalGrams = drinks.reduce(
    (acc, drink) => acc + gramsOfAlcohol(drink.volumeMl, drink.abvPercent),
    0
  );
  const standardDrinks = totalGrams / standardDrinkGrams;
  const minutes = Math.ceil((standardDrinks * 120) / 15) * 15; // 2h per standard drink
  return minutes;
};

interface DrinkAbsorptionWindow {
  startOffset: number; // minutes from simulation start
  gramsPerMinute: number;
  endOffset: number;
}

const normalizeProfile = (profile?: Partial<UserProfile>): UserProfile => ({
  ...DEFAULT_PROFILE,
  ...profile
});

export function simulateBac(
  drinks: DrinkEntry[],
  profileInput?: Partial<UserProfile>,
  now: Date = new Date()
): SimulationResult {
  if (!drinks.length) {
    return { timeline: [], estimatedZeroTime: undefined, currentBac: 0 };
  }

  const profile = normalizeProfile(profileInput);
  if (profile.weightKg <= 0 || profile.widmarkR <= 0) {
    return { timeline: [], estimatedZeroTime: undefined, currentBac: 0 };
  }

  const sorted = [...drinks].sort((a, b) =>
    a.intakeTime.localeCompare(b.intakeTime)
  );
  const startTime = parseISO(sorted[0].intakeTime);
  const lastDrinkEnd = sorted.reduce((latest, drink) => {
    const start = parseISO(drink.intakeTime);
    const end = addMinutes(start, profile.absorptionMinutes);
    return isAfter(end, latest) ? end : latest;
  }, startTime);

  const absorptionWindows: DrinkAbsorptionWindow[] = sorted.map((drink) => {
    const start = parseISO(drink.intakeTime);
    const offset = differenceInMinutes(start, startTime);
    const totalGrams = gramsOfAlcohol(drink.volumeMl, drink.abvPercent);
    const gramsPerMinute = totalGrams / profile.absorptionMinutes;
    return {
      startOffset: offset,
      endOffset: offset + profile.absorptionMinutes,
      gramsPerMinute
    };
  });

  const maxMinutes = 24 * 60; // cap at 24h window from earliest drink
  let bac = 0;
  const timeline: TimelinePoint[] = [];
  let estimatedZeroTime: string | undefined;

  for (let minute = 0; minute <= maxMinutes; minute++) {
    const currentTime = addMinutes(startTime, minute);
    let absorbedGrams = 0;

    absorptionWindows.forEach((window) => {
      if (minute >= window.startOffset && minute < window.endOffset) {
        absorbedGrams += window.gramsPerMinute;
      }
    });

    if (absorbedGrams > 0) {
      bac += (absorbedGrams / (profile.widmarkR * profile.weightKg * 1000)) * 100;
    }

    bac = Math.max(0, bac - profile.metabolismRate / 60);
    timeline.push({ time: currentTime.toISOString(), bac });

    const beyondAbsorption =
      isAfter(currentTime, lastDrinkEnd) || currentTime.getTime() === lastDrinkEnd.getTime();
    if (!estimatedZeroTime && beyondAbsorption && bac <= ZERO_TOLERANCE) {
      estimatedZeroTime = currentTime.toISOString();
      break;
    }
  }

  // If never hit zero within window, extend with last point
  if (!estimatedZeroTime && timeline.length) {
    estimatedZeroTime = addMinutes(startTime, maxMinutes).toISOString();
  }

  const currentBac = deriveCurrentBac(now, timeline);

  return { timeline, estimatedZeroTime, currentBac };
}

const deriveCurrentBac = (now: Date, timeline: TimelinePoint[]) => {
  if (!timeline.length) return 0;
  const first = parseISO(timeline[0].time);
  if (isBefore(now, first)) return 0;
  for (let i = timeline.length - 1; i >= 0; i--) {
    const pointTime = parseISO(timeline[i].time);
    if (isBefore(pointTime, now) || pointTime.getTime() === now.getTime()) {
      return timeline[i].bac;
    }
  }
  return timeline[timeline.length - 1].bac;
};

export const roundUpToNearest15 = (minutes: number) =>
  Math.ceil(minutes / 15) * 15;

