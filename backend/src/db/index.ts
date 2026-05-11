import Database from "better-sqlite3";
import { config } from "../config.js";
import { mkdirSync, readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!db) {
    const { databasePath } = config;
    const dir = dirname(databasePath);
    try {
      mkdirSync(dir, { recursive: true });
    } catch {
      /* dir exists */
    }
    db = new Database(databasePath);
    db.pragma("journal_mode = WAL");
  }
  return db;
}

export function initSchema(): void {
  const sql = readFileSync(join(__dirname, "schema.sql"), "utf-8");
  getDb().exec(sql);
}
