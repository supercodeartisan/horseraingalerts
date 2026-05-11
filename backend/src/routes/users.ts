import { Router, Response } from "express";
import { authMiddleware, type AuthenticatedRequest } from "../middleware/auth.js";
import { updateTelegramChatId } from "../services/auth.js";

const router = Router();
router.use(authMiddleware);

router.get("/me", (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  res.json({
    user: {
      id: user.id,
      email: user.email,
      telegram_chat_id: user.telegram_chat_id,
    },
  });
});

router.patch("/me/telegram", (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const { telegram_chat_id } = req.body as { telegram_chat_id?: string };
  if (!telegram_chat_id || typeof telegram_chat_id !== "string") {
    res.status(400).json({ error: "telegram_chat_id required" });
    return;
  }
  updateTelegramChatId(user.id, telegram_chat_id.trim());
  res.json({ ok: true, telegram_chat_id: telegram_chat_id.trim() });
});

export default router;
