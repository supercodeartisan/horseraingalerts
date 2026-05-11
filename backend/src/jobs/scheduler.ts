import cron from "node-cron";
import { processRacingData } from "../services/racingData.js";
import { MockRacingProvider } from "../data-providers/mockProvider.js";

/**
 * Scheduled job: fetch UK racing data, diff vs stored state, dispatch alerts.
 * Runs every 10 minutes. No duplicate alerts (enforced in alerts_sent + service).
 */
export function startScheduler(): void {
  const provider = new MockRacingProvider();

  cron.schedule("*/10 * * * *", async () => {
    try {
      await processRacingData(provider);
    } catch (e) {
      console.error("Racing data job error:", e);
    }
  });

  console.log("Racing data job scheduled (every 10 minutes).");
}
