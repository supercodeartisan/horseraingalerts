import { Router, Response } from "express";
import { authMiddleware, type AuthenticatedRequest } from "../middleware/auth.js";
import {
  getTrackedHorsesForUser,
  addTracking,
  removeTracking,
  searchHorsesByName,
  getHorseById,
} from "../services/horses.js";

const router = Router();
router.use(authMiddleware);

router.get("/tracked", (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const horses = getTrackedHorsesForUser(user.id);
  res.json({ horses });
});

router.post("/track", (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const name = req.body?.name;
  if (!name || typeof name !== "string") {
    res.status(400).json({ error: "Horse name required" });
    return;
  }
  try {
    const horse = addTracking(user.id, name);
    res.status(201).json({ horse });
  } catch (e: any) {
    res.status(400).json({ error: e?.message ?? "Failed to add horse" });
  }
});

router.delete("/track/:horseId", (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const horseId = parseInt(req.params.horseId, 10);
  if (Number.isNaN(horseId)) {
    res.status(400).json({ error: "Invalid horse id" });
    return;
  }
  const removed = removeTracking(user.id, horseId);
  if (!removed) res.status(404).json({ error: "Horse not in your list" });
  else res.json({ ok: true });
});

router.get("/search", (req: AuthenticatedRequest, res: Response) => {
  const q = (req.query.q as string) ?? "";
  const horses = searchHorsesByName(q);
  res.json({ horses });
});

router.get("/:horseId", (req: AuthenticatedRequest, res: Response) => {
  const horseId = parseInt(req.params.horseId, 10);
  if (Number.isNaN(horseId)) {
    res.status(400).json({ error: "Invalid horse id" });
    return;
  }
  const horse = getHorseById(horseId);
  if (!horse) res.status(404).json({ error: "Horse not found" });
  else res.json({ horse });
});

export default router;
