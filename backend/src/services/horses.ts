import { getDb } from "../db/index.js";

export interface Horse {
  id: number;
  name: string;
  created_at: string;
}

export function findOrCreateHorse(name: string): Horse {
  const db = getDb();
  const n = name.trim();
  if (!n) throw new Error("Horse name required");
  let row = db.prepare("SELECT id, name, created_at FROM horses WHERE name = ?").get(n) as Horse | undefined;
  if (!row) {
    db.prepare("INSERT INTO horses (name) VALUES (?)").run(n);
    row = db.prepare("SELECT id, name, created_at FROM horses WHERE name = ?").get(n) as Horse;
  }
  return row;
}

export function getHorseById(id: number): Horse | undefined {
  const db = getDb();
  return db.prepare("SELECT id, name, created_at FROM horses WHERE id = ?").get(id) as Horse | undefined;
}

export function getTrackedHorsesForUser(userId: number): Horse[] {
  const db = getDb();
  const rows = db.prepare(`
    SELECT h.id, h.name, h.created_at
    FROM horses h
    INNER JOIN user_horses uh ON uh.horse_id = h.id
    WHERE uh.user_id = ?
    ORDER BY h.name
  `).all(userId) as Horse[];
  return rows;
}

export function addTracking(userId: number, horseName: string): Horse {
  const horse = findOrCreateHorse(horseName);
  const db = getDb();
  try {
    db.prepare("INSERT INTO user_horses (user_id, horse_id) VALUES (?, ?)").run(userId, horse.id);
  } catch (e: any) {
    if (e?.code === "SQLITE_CONSTRAINT_PRIMARYKEY") {
      return horse;
    }
    throw e;
  }
  return horse;
}

export function removeTracking(userId: number, horseId: number): boolean {
  const db = getDb();
  const res = db.prepare("DELETE FROM user_horses WHERE user_id = ? AND horse_id = ?").run(userId, horseId);
  return res.changes > 0;
}

export function searchHorsesByName(q: string): Horse[] {
  const db = getDb();
  const like = `%${q.trim()}%`;
  return db.prepare(
    "SELECT id, name, created_at FROM horses WHERE name LIKE ? ORDER BY name LIMIT 20"
  ).all(like) as Horse[];
}
