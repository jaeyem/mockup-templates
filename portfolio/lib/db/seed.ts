/**
 * Adds the placeholder projects and services by hand. Safe to run more than once.
 * You rarely need this: `npm run db:migrate` (which runs before every dev start and build)
 * already seeds a brand-new database.
 *
 *   npm run db:seed
 */
import { config } from "dotenv";
import { connect } from "./connect";
import { seedDatabase } from "./seeding";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("DATABASE_URL is not set. Add it to .env.local, then run this again.");
    process.exit(1);
  }
  await seedDatabase(await connect(url));
  process.exit(0);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
