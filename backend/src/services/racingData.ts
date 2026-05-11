import { getDb } from "../db/index.js";
import type { IRacingDataProvider, RaceInfo, RunnerStatus } from "../data-providers/types.js";
import { sendAlert, wasAlertSent, markAlertSent } from "./alerts.js";

const STATUS_ORDER: RunnerStatus[] = ["entered", "declared", "odds_available"];

function statusRank(s: RunnerStatus): number {
  const i = STATUS_ORDER.indexOf(s);
  return i >= 0 ? i : -1;
}

/**
 * Process fetched UK racing data:
 * - Upsert races and runners.
 * - Detect new entered / declared / odds_available per horse per race.
 * - For each tracked user+horse, send at most one alert per (horse, race, event);
 *   never duplicate.
 */
export async function processRacingData(provider: IRacingDataProvider): Promise<void> {
  const db = getDb();
  const { races } = await provider.fetchUKRacing();

  for (const r of races) {
    const venue = r.venue ?? "";
    const raceType = r.race_type ?? "flat";
    let raceId: number;

    const existing = db.prepare("SELECT id FROM races WHERE external_id = ?").get(r.external_id) as
      | { id: number }
      | undefined;

    if (existing) {
      raceId = existing.id;
      db.prepare(
        "UPDATE races SET name = ?, venue = ?, race_date = ?, race_type = ?, updated_at = datetime('now') WHERE id = ?"
      ).run(r.name, venue, r.race_date, raceType, raceId);
    } else {
      const res = db
        .prepare(
          "INSERT INTO races (external_id, name, venue, race_date, race_type) VALUES (?, ?, ?, ?, ?)"
        )
        .run(r.external_id, r.name, venue, r.race_date, raceType);
      raceId = res.lastInsertRowid as number;
    }

    for (const run of r.runners) {
      const horseName = run.horse_name?.trim();
      if (!horseName) continue;

      let horse = db.prepare("SELECT id FROM horses WHERE name = ?").get(horseName) as
        | { id: number }
        | undefined;
      if (!horse) {
        db.prepare("INSERT INTO horses (name) VALUES (?)").run(horseName);
        horse = db.prepare("SELECT id FROM horses WHERE name = ?").get(horseName) as { id: number };
      }
      const horseId = horse.id;

      const prev = db
        .prepare(
          "SELECT status, odds_value FROM race_horses WHERE race_id = ? AND horse_id = ?"
        )
        .get(raceId, horseId) as { status: RunnerStatus; odds_value: string | null } | undefined;

      const newStatus = run.status;
      const newOdds = run.odds ?? null;

      const prevRank = prev ? statusRank(prev.status) : -1;
      const newRank = statusRank(newStatus);

      if (newRank <= prevRank && prev?.odds_value === newOdds) continue;

      db.prepare(
        "INSERT INTO race_horses (race_id, horse_id, status, odds_value, updated_at) VALUES (?, ?, ?, ?, datetime('now')) ON CONFLICT(race_id, horse_id) DO UPDATE SET status = excluded.status, odds_value = excluded.odds_value, updated_at = excluded.updated_at"
      ).run(raceId, horseId, newStatus, newOdds);

      const eventsToEmit: RunnerStatus[] = [];
      if (newRank >= 0 && prevRank < 0) eventsToEmit.push("entered");
      if (newRank >= 1 && prevRank < 1) eventsToEmit.push("declared");
      if (newRank >= 2 && prevRank < 2) eventsToEmit.push("odds_available");

      const users = db
        .prepare(
          "SELECT u.id, u.telegram_chat_id FROM users u INNER JOIN user_horses uh ON uh.user_id = u.id WHERE uh.horse_id = ?"
        )
        .all(horseId) as { id: number; telegram_chat_id: string | null }[];

      for (const u of users) {
        for (const ev of eventsToEmit) {
          if (wasAlertSent(u.id, horseId, raceId, ev)) continue;
          const sent = await sendAlert(
            u.telegram_chat_id,
            horseName,
            r.name,
            venue,
            r.race_date,
            ev,
            ev === "odds_available" ? newOdds ?? undefined : undefined
          );
          if (sent) markAlertSent(u.id, horseId, raceId, ev);
        }
      }
    }
  }
}
