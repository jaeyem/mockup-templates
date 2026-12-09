// Copies the ready-made designs from the repository's `templates/` folder into `public/previews/`,
// so the site can show them at /previews/<slug>.html. Runs before `npm run dev` and `npm run build`.
// Fails if a design listed in lib/templates.ts has no HTML file.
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

const listed = [...readFileSync(join(root, "lib", "templates.ts"), "utf8").matchAll(/slug: "([a-z0-9-]+)"/g)].map(
  (m) => m[1],
);
const available = new Set(files.map((f) => f.replace(/\.html$/, "")));
const missing = listed.filter((slug) => !available.has(slug));
const unlisted = [...available].filter((slug) => !listed.includes(slug));

if (missing.length) {
  console.error(`sync-templates: lib/templates.ts lists designs with no file in templates/: ${missing.join(", ")}`);
  process.exit(1);
}
if (unlisted.length) {
  console.warn(`sync-templates: not shown on the site yet (add them to lib/templates.ts): ${unlisted.join(", ")}`);
}
console.log(`sync-templates: copied ${files.length} designs to public/previews`);
