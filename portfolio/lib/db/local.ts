/**
 * Local-development database: PGlite, a real Postgres compiled to WebAssembly.
 * Never used in production (connect() only imports this for `pglite:` URLs).
 */
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import type { Database } from "./connect";
import * as schema from "./schema";

const globalForPglite = globalThis as unknown as { __pglite?: Map<string, PGlite> };

export function connectLocal(dir: string): Database {
  globalForPglite.__pglite ??= new Map();
  let client = globalForPglite.__pglite.get(dir);
  if (!client) {
    client = new PGlite(dir || "./.pglite");
    globalForPglite.__pglite.set(dir, client);
  }
  // Both drivers expose the same Drizzle query builder; the app only uses the shared API.
  return drizzle(client, { schema }) as unknown as Database;
}
