import "server-only";
import { connect, type Database } from "./connect";

export type { Database };

let instance: Promise<Database> | null = null;

/** True when DATABASE_URL is set. Without it, public pages fall back to placeholder content. */
export function hasDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export function getDb(): Promise<Database> {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local and add your Neon connection string.");
  }
  instance ??= connect(url);
  return instance;
}
