import TelegramBot from "node-telegram-bot-api";
import { getDb } from "../db/index.js";
import { config } from "../config.js";
import type { RunnerStatus } from "../data-providers/types.js";

let bot: TelegramBot | null = null;

function getBot(): TelegramBot | null {
  if (!config.telegramBotToken) return null;
  if (!bot) bot = new TelegramBot(config.telegramBotToken, { polling: false });
  return bot;
}

export function hasTelegramConfigured(): boolean {
  return !!config.telegramBotToken;
}

/**
 * Send one alert. Returns true if sent, false if skipped (e.g. no chat_id).
 */
export async function sendAlert(
  telegramChatId: string | null,
  horseName: string,
  raceName: string,
  venue: string,
  raceDate: string,
  alertType: RunnerStatus,
  odds?: string
): Promise<boolean> {
  if (!telegramChatId) return false;
  const b = getBot();
  if (!b) return false;

  const eventLabel =
    alertType === "entered"
      ? "entered for a race"
      : alertType === "declared"
      ? "declared to run"
      : "has odds available";

  let text = `🐴 *${escapeMarkdown(horseName)}* ${eventLabel}.\n\n`;
  text += `Race: ${escapeMarkdown(raceName)}\n`;
  text += `Venue: ${escapeMarkdown(venue)}\n`;
  text += `Date: ${raceDate}\n`;
  if (alertType === "odds_available" && odds) text += `Odds: ${odds}\n`;

  try {
    await b.sendMessage(telegramChatId, text, { parse_mode: "Markdown" });
    return true;
  } catch (e) {
    console.error("Telegram send error:", e);
    return false;
  }
}

function escapeMarkdown(s: string): string {
  return s.replace(/([_*\[\]()~`>#+=|{}.!-])/g, "\\$1");
}

/**
 * Check if we already sent this (user, horse, race, alert_type). Never duplicate.
 */
export function wasAlertSent(
  userId: number,
  horseId: number,
  raceId: number,
  alertType: RunnerStatus
): boolean {
  const db = getDb();
  const row = db
    .prepare(
      "SELECT 1 FROM alerts_sent WHERE user_id = ? AND horse_id = ? AND race_id = ? AND alert_type = ?"
    )
    .get(userId, horseId, raceId, alertType);
  return !!row;
}

/**
 * Record that we sent this alert (for dedup).
 */
export function markAlertSent(
  userId: number,
  horseId: number,
  raceId: number,
  alertType: RunnerStatus
): void {
  const db = getDb();
  db.prepare(
    "INSERT INTO alerts_sent (user_id, horse_id, race_id, alert_type) VALUES (?, ?, ?, ?)"
  ).run(userId, horseId, raceId, alertType);
}
