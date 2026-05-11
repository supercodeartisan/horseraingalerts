import type { IRacingDataProvider, RaceInfo, RaceRunner } from "./types.js";

/**
 * Mock UK racing data for MVP development.
 * Replace with The Racing API (or similar) when keys are available.
 */
export class MockRacingProvider implements IRacingDataProvider {
  async fetchUKRacing(): Promise<{ races: RaceInfo[] }> {
    const today = new Date().toISOString().slice(0, 10);
    const races: RaceInfo[] = [
      {
        external_id: "mock-ascot-1",
        name: "1:30 Ascot",
        venue: "Ascot",
        race_date: today,
        race_type: "flat",
        runners: [
          { horse_name: "Thunder Strike", status: "odds_available", odds: "3/1" },
          { horse_name: "Midnight Runner", status: "declared" },
          { horse_name: "Golden Star", status: "entered" },
        ],
      },
      {
        external_id: "mock-chelt-1",
        name: "2:10 Cheltenham",
        venue: "Cheltenham",
        race_date: today,
        race_type: "jumps",
        runners: [
          { horse_name: "Storm Chaser", status: "odds_available", odds: "5/2" },
          { horse_name: "Silver Shadow", status: "declared" },
          { horse_name: "Golden Star", status: "entered" },
        ],
      },
    ];
    await new Promise((r) => setTimeout(r, 100));
    return { races };
  }
}
