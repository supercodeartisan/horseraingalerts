/**
 * Pluggable racing data provider.
 * Implement MockRacingProvider for dev; add TheRacingAPI provider when you have keys.
 */

export type RunnerStatus = "entered" | "declared" | "odds_available";

export interface RaceRunner {
  horse_name: string;
  status: RunnerStatus;
  odds?: string;
}

export interface RaceInfo {
  external_id: string;
  name: string;
  venue: string;
  race_date: string;
  race_type: "flat" | "jumps";
  runners: RaceRunner[];
}

export interface RacingDataResult {
  races: RaceInfo[];
}

export interface IRacingDataProvider {
  fetchUKRacing(): Promise<RacingDataResult>;
}
