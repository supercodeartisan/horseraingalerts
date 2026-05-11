import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { getDb } from "../db/index.js";
import { config } from "../config.js";

const SALT_ROUNDS = 10;

export interface AuthUser {
  id: number;
  email: string;
  telegram_chat_id: string | null;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function createToken(user: AuthUser): string {
  return jwt.sign(
    { sub: user.id, email: user.email },
    config.jwtSecret,
    { expiresIn: "7d" }
  );
}

export function verifyToken(token: string): AuthUser | null {
  try {
    const decoded = jwt.verify(token, config.jwtSecret) as { sub: number; email: string };
    const db = getDb();
    const row = db.prepare(
      "SELECT id, email, telegram_chat_id FROM users WHERE id = ?"
    ).get(decoded.sub) as { id: number; email: string; telegram_chat_id: string | null } | undefined;
    if (!row) return null;
    return {
      id: row.id,
      email: row.email,
      telegram_chat_id: row.telegram_chat_id,
    };
  } catch {
    return null;
  }
}

export function findByEmail(email: string): { id: number; email: string; password_hash: string; telegram_chat_id: string | null } | undefined {
  const db = getDb();
  return db.prepare(
    "SELECT id, email, password_hash, telegram_chat_id FROM users WHERE email = ?"
  ).get(email.trim().toLowerCase()) as any;
}

export async function createUser(email: string, password: string): Promise<AuthUser> {
  const db = getDb();
  const hash = await hashPassword(password);
  const emailNorm = email.trim().toLowerCase();
  const res = db.prepare(
    "INSERT INTO users (email, password_hash) VALUES (?, ?)"
  ).run(emailNorm, hash);
  const id = res.lastInsertRowid as number;
  return { id, email: emailNorm, telegram_chat_id: null };
}

export function updateTelegramChatId(userId: number, chatId: string): void {
  const db = getDb();
  db.prepare("UPDATE users SET telegram_chat_id = ? WHERE id = ?").run(chatId, userId);
}
