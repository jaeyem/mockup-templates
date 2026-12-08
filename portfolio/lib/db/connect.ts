import { neon } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import * as schema from "./schema";

export type Database = NeonHttpDatabase<typeof schema>;

/**
 * Opens a database from a connection string.
 * - `postgres://…` / `postgresql://…`: Neon over HTTP (production and preview).
 * - `pglite:./path`: an embedded Postgres on disk, for local development without Neon.
 *   It's loaded only when asked for and is excluded from the deployed bundle.
 */
export async function connect(url: string): Promise<Database> {
  if (url.startsWith("pglite:")) {
    const { connectLocal } = await import("./local");
    return connectLocal(url.slice("pglite:".length));
  }
  return drizzle(neon(url), { schema });
}
