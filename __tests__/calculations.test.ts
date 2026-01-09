import { describe, expect, it } from "vitest";
import { gramsOfAlcohol, ruleOfThumbWaitMinutes, simulateBac } from "@/lib/calculations";
import { DrinkEntry, UserProfile } from "@/lib/types";

const baseProfile: UserProfile = {
  weightKg: 70,
  sexAtBirth: "female",
  metabolismRate: 0.015,
  standardDrinkGrams: 12,
  widmarkR: 0.55,
  absorptionMinutes: 45
};

describe("calculations", () => {
  it("computes grams of alcohol correctly", () => {
    const grams = gramsOfAlcohol(330, 5); // 330ml beer 5%
    expect(grams).toBeCloseTo(13.0185, 3);
  });

  it("rounds rule-of-thumb wait to next 15 minutes", () => {
    const drink: DrinkEntry = {
      id: "1",
      name: "Test",
      category: "beer",
      abvPercent: 5,
      volumeMl: 500,
      intakeTime: new Date().toISOString()
    };
    const wait = ruleOfThumbWaitMinutes([drink], 12); // ~19.7g => 1.64 drinks => 197 min -> 210
    expect(wait % 15).toBe(0);
    expect(wait).toBeGreaterThanOrEqual(195);
  });

  it("simulates BAC decline and returns zero time", () => {
    const drink: DrinkEntry = {
      id: "1",
      name: "Test",
      category: "beer",
      abvPercent: 5,
      volumeMl: 500,
      intakeTime: new Date().toISOString()
    };
    const result = simulateBac([drink], baseProfile);
    expect(result.timeline.length).toBeGreaterThan(0);
    expect(result.currentBac).toBeGreaterThan(0);
    expect(result.estimatedZeroTime).toBeDefined();
  });

  it("orders multiple drinks chronologically in simulation", () => {
    const now = new Date();
    const later = new Date(now.getTime() + 60 * 60 * 1000);
    const drinks: DrinkEntry[] = [
      {
        id: "2",
        name: "Later",
        category: "wine",
        abvPercent: 12,
        volumeMl: 150,
        intakeTime: later.toISOString()
      },
      {
        id: "1",
        name: "Earlier",
        category: "beer",
        abvPercent: 5,
        volumeMl: 330,
        intakeTime: now.toISOString()
      }
    ];
    const result = simulateBac(drinks, baseProfile);
    expect(result.timeline[0].time.startsWith(now.toISOString().slice(0, 16))).toBe(true);
  });
});

