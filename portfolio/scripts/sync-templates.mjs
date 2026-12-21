// Copies the ready-made designs from the repository's `templates/` folder into `public/previews/`,
// so the site can show them at /previews/<slug>.html. Runs before `npm run dev` and `npm run build`.
// The copies get the made-up sample business from template-demo.mjs instead of [BUSINESS NAME]-style fields.
// Fails if a template seeded in lib/db/seed-data.ts has no HTML file or no screenshot.
// Also writes lib/template-demos.json, the list of demo pages that exist. The site and the admin check it,
// so a "Live preview" button never points at a page that isn't there.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";
import { applyDemo, templateDemo } from "./template-demo.mjs";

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

/** The template with its SITE block filled with sample content, or null if it can't be filled. */
function withDemo(html, slug) {
  const demo = templateDemo[slug.replace(/-2$/, "")];
  const start = html.indexOf("const SITE = {");
  const end = html.indexOf("};", start) + 2;
  if (!demo || start === -1 || end < start) return null;
  const sandbox = {};
  runInNewContext(html.slice(start, end).replace("const SITE =", "SITE ="), sandbox);
  const site = applyDemo(sandbox.SITE, demo);
  return (
    html.slice(0, start) +
    `const SITE = ${JSON.stringify(site, null, 2)};` +
    html
      .slice(end)
      // Photo spots without a photo: a plain tinted panel instead of a "Photo: …" label.
      .replace('placeholder("Photo: " + alt,', 'placeholder("",')
      .replace(
        /Preview website made for (<strong[^>]*>\$\{esc\(SITE\.name\)\}<\/strong>) – not yet live/,
        "Template demo: $1 is a made-up business",
      )
      .replace("Website preview by ${esc(SITE.studio)}", "Template by ${esc(SITE.studio)}")
  );
}

for (const f of files) {
  const slug = f.replace(/\.html$/, "");
  const html = readFileSync(join(source, f), "utf8");
  const filled = withDemo(html, slug);
  if (!filled) console.warn(`sync-templates: no sample content for ${slug}, copied as is`);
  writeFileSync(join(target, f), filled ?? html);
}

// The seeded templates: the slugs between `const templateRows` and `seedTemplates`.
const seed = readFileSync(join(root, "lib", "db", "seed-data.ts"), "utf8");
const block = seed.slice(seed.indexOf("const templateRows"), seed.indexOf("export const seedTemplates"));
const seeded = [...block.matchAll(/slug: "([a-z0-9-]+)"/g)].map((m) => m[1]);
const available = new Set(files.map((f) => f.replace(/\.html$/, "")));
const shots = join(root, "public", "template-shots");

// Templates on the template host have no file here, but need screenshots like the rest.
const hostedBlock = seed.slice(seed.indexOf("export const hostedTemplateRows"), seed.indexOf("export const seedHostedTemplates"));
const hosted = [...hostedBlock.matchAll(/slug: "([a-z0-9-]+)"/g)].map((m) => m[1]);

const noHtml = seeded.filter((slug) => !available.has(slug));
const noShot = [...seeded, ...hosted].filter((slug) => !existsSync(join(shots, `${slug}.jpg`)));
const unseeded = [...available].filter((slug) => !seeded.includes(slug));

if (noHtml.length) {
  console.error(`sync-templates: seeded templates with no file in templates/: ${noHtml.join(", ")}`);
  process.exit(1);
}
if (noShot.length) {
  console.error(`sync-templates: seeded templates with no public/template-shots/<slug>.jpg: ${noShot.join(", ")}`);
  process.exit(1);
}
const noMobileShot = [...seeded, ...hosted].filter((slug) => !existsSync(join(root, "public", "template-shots-mobile", `${slug}.jpg`)));
if (noMobileShot.length) {
  console.warn(
    `sync-templates: no public/template-shots-mobile/<slug>.jpg for ${noMobileShot.join(", ")} (the carousel's Mobile view)`,
  );
}
if (unseeded.length) {
  console.warn(`sync-templates: copied but not in the seed (add them in Admin → Templates): ${unseeded.join(", ")}`);
}
// The demo pages that exist, for lib/previews.ts. Sorted so the file only changes when the list does.
const manifest = { generatedBy: "scripts/sync-templates.mjs", demos: [...available].sort() };
writeFileSync(join(root, "lib", "template-demos.json"), JSON.stringify(manifest, null, 2) + "\n");

console.log(`sync-templates: copied ${files.length} designs to public/previews`);
