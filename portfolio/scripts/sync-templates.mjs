// Copies the ready-made designs from the repository's `templates/` folder into `public/previews/`,
// so the site can show them at /previews/<slug>.html. Runs before `npm run dev` and `npm run build`.
// Fails if a template seeded in lib/db/seed-data.ts has no HTML file or no screenshot.
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(root, "..", "templates");
const target = join(root, "public", "previews");

if (!existsSync(source)) {
  console.error(
    `\nsync-templates: can't find ${source}.\n` +
      "The designs live in the templates/ folder next to this project. On Vercel, keep\n" +
      '"Include files outside the root directory in the Build Step" turned on (Settings → Build and Deployment).\n',
  );
  process.exit(1);
}

const files = readdirSync(source).filter((f) => f.endsWith(".html"));
rmSync(target, { recursive: true, force: true });
mkdirSync(target, { recursive: true });
for (const f of files) copyFileSync(join(source, f), join(target, f));

// The seeded templates: the slugs between `const templateRows` and `seedTemplates`.
const seed = readFileSync(join(root, "lib", "db", "seed-data.ts"), "utf8");
const block = seed.slice(seed.indexOf("const templateRows"), seed.indexOf("export const seedTemplates"));
const seeded = [...block.matchAll(/slug: "([a-z0-9-]+)"/g)].map((m) => m[1]);
const available = new Set(files.map((f) => f.replace(/\.html$/, "")));
const shots = join(root, "public", "template-shots");

const noHtml = seeded.filter((slug) => !available.has(slug));
const noShot = seeded.filter((slug) => !existsSync(join(shots, `${slug}.jpg`)));
const unseeded = [...available].filter((slug) => !seeded.includes(slug));

if (noHtml.length) {
  console.error(`sync-templates: seeded templates with no file in templates/: ${noHtml.join(", ")}`);
  process.exit(1);
}
if (noShot.length) {
  console.error(`sync-templates: seeded templates with no public/template-shots/<slug>.jpg: ${noShot.join(", ")}`);
  process.exit(1);
}
if (unseeded.length) {
  console.warn(`sync-templates: copied but not in the seed (add them in Admin → Templates): ${unseeded.join(", ")}`);
}
console.log(`sync-templates: copied ${files.length} designs to public/previews`);
