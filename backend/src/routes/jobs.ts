import { Router, Request, Response } from "express";
import { processRacingData } from "../services/racingData.js";
import { MockRacingProvider } from "../data-providers/mockProvider.js";

const router = Router();

/**
 * Manual trigger for racing data job (useful for testing).
 * In production, consider protecting this or removing it.
 */
router.post("/run-racing", async (_req: Request, res: Response) => {
  try {
    const provider = new MockRacingProvider();
    await processRacingData(provider);
    res.json({ ok: true, message: "Racing job completed" });
  } catch (e) {
    console.error("Manual racing job error:", e);
    res.status(500).json({ error: "Job failed" });
  }
});

export default router;
