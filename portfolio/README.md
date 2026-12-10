# StudioVertix: studio site and template showcase

The site for StudioVertix, a web studio that builds websites and web apps for growing businesses. It shows selected
work and the ready-made templates, states prices and the process up front, and turns a visit into a short message.
Content is managed from `/admin`.

The design plan (concept, palette with contrast ratios, type, layout wireframes, motion tokens) and the self-critique
are in [DESIGN.md](DESIGN.md).

## Stack

| Concern   | Choice                                                                                                |
| --------- | ----------------------------------------------------------------------------------------------------- |
| Framework | Next.js 16 (App Router, Cache Components, TypeScript strict)                                          |
| Styling   | Tailwind CSS 4 with design tokens in `app/globals.css`; Radix primitives (accordion, dialog) restyled |
| Motion    | Motion for component animation, Lenis for smooth scroll, React `<ViewTransition>` for route changes   |
| Data      | Neon Postgres via `@neondatabase/serverless`, Drizzle ORM and drizzle-kit                             |
| Forms     | React Hook Form and Zod (one schema shared by form and server action), Server Actions                 |
| Email     | Resend (notification to the studio, confirmation to the sender)                                       |
| Images    | `next/image`, Vercel Blob for admin uploads                                                           |
| Auth      | Auth.js v5 with Google, restricted to `ADMIN_EMAIL`                                                   |
| Security  | Honeypot, minimum fill time, Postgres-backed rate limit (3 per 15 minutes per hashed IP)              |
| Analytics | Vercel Analytics and Speed Insights (loaded only on Vercel)                                           |
| Icons     | Lucide                                                                                                |

## Before you launch: replace the placeholders

Placeholder content is labeled as such on the site. Everything here is editable in `/admin` unless a file is named.

- **Projects** (`/admin/projects`): none are seeded, so `/work` says client projects are on the way and points to the
  templates, and the home page leaves out the selected-work section. Add a case study when a client project goes live.
  Its **Result** field is shown in orange on the case card: only put a number there if you measured it.
- [ ] **Prices** (`/admin/pricing`): Starter $300, Business $650, Custom web app from $1,200, Care plan $25/month.
      The peso amounts are optional; fill them in or leave them empty. The payment terms line is `paymentTerms` in
      `lib/site.ts`.
- [ ] **FAQ** (`/admin/faqs`): eight seeded answers. Check every promise in them (timelines, revisions, hosting).
- [ ] **Template descriptions and features** (`/admin/templates`).
- [ ] **Services** (`/admin/services`): names, descriptions and images.
- [ ] **About**: the studio's story and photo, in `app/(site)/about/page.tsx` and `components/home/about-teaser.tsx`
      (search for `PLACEHOLDER`).
- [ ] **Settings** (`/admin/settings`): availability badge, public email, social links. Empty links are hidden.
- [ ] **Privacy and Terms**: `app/(site)/privacy/page.tsx` and `app/(site)/terms/page.tsx` are starting points, not
      legal advice. Have them checked.
- [ ] **Testimonials** (`/admin/testimonials`): none are seeded. The section, and the avatar row in the hero, stay
      hidden until you add a real one with the client's permission.
- [ ] **Promises in the copy**: "reply within one working day" (contact page, confirmation email) and "two weeks,
      first call to launch" (process section, `components/home/process.tsx`).

## Local setup

Requires Node.js 20 or later.

```bash
npm install
cp .env.example .env.local
```

Two choices for a local database:

**Option A: no account needed (embedded Postgres).** In `.env.local` set `DATABASE_URL=pglite:./.pglite`. This runs a
real Postgres in-process ([PGlite](https://pglite.dev)), stored in `./.pglite`. It's for local development only and is
never deployed. It can be opened by one process at a time, so stop `npm run dev` before `npm run build`.

**Option B: Neon.** Use a Neon connection string from a separate branch, not production (see below).

```bash
npm run dev
```

Before starting, this copies the template files and brings the database up to date (see **Migrations**). Open
http://localhost:3000.

**Without any `DATABASE_URL`** the public pages still render with the placeholder content, so the design can be
previewed. The contact form and admin say that no database is connected.

### Scripts

| Command                       | What it does                                                             |
| ----------------------------- | ------------------------------------------------------------------------ |
| `npm run dev`                 | Development server (syncs templates and migrates first)                  |
| `npm run build` / `npm start` | Production build and server (also syncs and migrates first)              |
| `npm run sync-templates`      | Copy `../templates/*.html` into `public/previews/`                       |
| `npm run typecheck`           | `tsc --noEmit`                                                           |
| `npm run lint`                | ESLint                                                                   |
| `npm run format`              | Prettier, with Tailwind class sorting                                    |
| `npm run db:generate`         | Create a migration after editing `lib/db/schema.ts`                      |
| `npm run db:migrate`          | Apply pending migrations and seed any table they create                  |
| `npm run db:seed`             | Add the placeholder content by hand. Safe to re-run: it never overwrites |
| `npm run db:studio`           | Browse the database in Drizzle Studio                                    |

## Database (Neon)

The production database is the Neon database connected to the Vercel project; the integration sets `DATABASE_URL`.
If you gave the integration a custom prefix (so the variable is called, say, `STORAGE_URL`), add a `DATABASE_URL`
variable with the same value.

To work against Neon locally, create a branch in the Neon console, copy its pooled connection string from **Connect**
and put it in `.env.local`.

### Tables

| Table              | Holds                                                                                        |
| ------------------ | -------------------------------------------------------------------------------------------- |
| `projects`         | Case studies: summary, Markdown content, category, platform, tech stack, result, images      |
| `templates`        | Showcase templates: business type, description, features, price, screenshot, preview address |
| `services`         | Name, description, image, order                                                              |
| `pricing_packages` | USD and optional PHP price, "from" flag, one-time or monthly, features, highlight            |
| `testimonials`     | Real client quotes only, with optional photo and project link                                |
| `faqs`             | Question, answer, order                                                                      |
| `site_settings`    | One row: availability badge on/off and text, public email, social links                      |
| `inquiries`        | Contact form messages, with optional package and template, status, notes, read flag          |

### Migrations

**Every build runs `npm run db:migrate` first** (`lib/db/migrate.ts`). It:

1. notes which content tables already exist;
2. applies the migrations in `lib/db/migrations` that haven't run yet (nothing, if none are pending);
3. adds placeholder content **only to tables that step 2 created**;
4. deletes the four placeholder case studies earlier versions seeded (AgLugan, family gift exchange, aeronautical
   3D portfolio, VertixHub), but only while they still carry the placeholder note or placeholder screenshots, and
   moves services that used those screenshots onto template thumbnails.

So a brand-new database gets all the placeholder content; an existing database that gains a new table (as when this
redesign added `templates`, `pricing_packages`, `faqs` and `site_settings`) gets content for that table only; and
anything you've edited or deleted in existing tables is never touched. Migration `0002` also fills the new
`platform`, `result_stat` and service `image` columns for the four placeholder projects and the original services,
only where those are still empty.

After a schema change: edit `lib/db/schema.ts`, run `npm run db:generate`, and commit the new file in
`lib/db/migrations/`. The next deploy applies it.

## Templates

The template HTML lives in the repository's `templates/` folder, next to this project.

- `scripts/sync-templates.mjs` runs before every dev start and build. It copies `../templates/*.html` into
  `public/previews/` (ignored by git), served at `/previews/<slug>.html`. It fails the build if a seeded template has
  no HTML file or no screenshot, and warns about HTML files that aren't seeded.
- The copies are filled with a made-up sample business per trade from `scripts/template-demo.mjs` (name, phone in
  the fictional 555-01xx range, services, hours, areas), so the showcase shows no `[BUSINESS NAME]`-style fields. The
  source files in `templates/` keep those fields for client work. Ratings and reviews are left empty, so those
  sections stay hidden: no invented reviews. Photo spots without a photo show a plain tinted panel. Each preview's
  top bar says the business is made up.
- The list shown on the site comes from the `templates` table (`/admin/templates`). The first eight by sort order
  appear in the home page carousel.
- Each template has a full-page screenshot in `public/template-shots/<slug>.jpg`, 1280 px wide, which the carousel
  scrolls inside a browser frame, plus a 1280×800 thumbnail in `public/template-thumbs/`. To regenerate one, open
  `/previews/<slug>.html` (the filled copy, not the source file) at 1280×800 with reduced motion, scroll to the bottom
  so everything loads, then take a full-page screenshot and save it as a JPEG (quality around 75).
- The carousel's phone view uses `public/template-shots-mobile/<slug>.jpg`: a full-page shot at 390 px wide and 2×
  density, cut off at 5500 CSS px tall (taller images go past what the AVIF and WebP encoders accept). Fixed bars at
  the bottom of the template should be unpinned before shooting, or they show up halfway down. The sync script warns
  about seeded templates with no mobile shot; those just hide the Desktop/Mobile switch.
- Each template also has an accent colour (the frame's glow and shadow, the active rail dot) and the address shown
  in the fake browser bar. Both are set in the admin. Migration `0003_template_carousel` adds these columns and fills
  them for the seeded templates.

To add a template: put `your-slug.html` in `templates/`, add `public/template-shots/your-slug.jpg` (or upload the
screenshot in the admin instead), then create it in `/admin/templates` with the preview address
`/previews/your-slug.html`.

"Use this template" opens `/contact?template=<slug>`, and the pricing buttons open `/contact?package=<id>`. The form
arrives with that choice filled in, and the inquiry records it.

## Admin sign-in (Google)

1. [Google Cloud Console](https://console.cloud.google.com) → **APIs & Services** → **OAuth consent screen**: set it
   up as **External** and add your Google address as a test user. Testing mode is fine, since only you sign in.
2. **Credentials** → **Create credentials** → **OAuth client ID** → **Web application**, with these redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://YOUR-DOMAIN/api/auth/callback/google`
3. Put the client ID and secret in `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`.
4. Generate `AUTH_SECRET` with `npx auth secret`.
5. Set `ADMIN_EMAIL` to the Google address you sign in with.

Any other account is refused. Access is checked by `proxy.ts`, inside every admin page and inside every admin action.

## Email (Resend)

1. Create an API key at [resend.com](https://resend.com) and put it in `RESEND_API_KEY`.
2. Under **Domains**, add your domain and its DNS records.
3. Set `RESEND_FROM_EMAIL`, for example `StudioVertix <hello@studiovertix.com>`.

New inquiries are emailed to **janmichael@studiovertix.com** (set `INQUIRY_EMAIL` to change it), with the sender's
address as reply-to. The confirmation sent to the client has the studio inbox as its reply-to.

Until studiovertix.com is verified in Resend, Resend only delivers to the address on your Resend account, so neither
the notifications nor the confirmations reach anyone else. Inquiries are saved before any email is sent, so an email failure never loses a message.

## Deploy to Vercel

The site lives in the `portfolio/` folder of a larger repository.

1. Push the repository to GitHub.
2. Import it in [Vercel](https://vercel.com/new). Set **Root Directory** to `portfolio` (for an existing project:
   **Settings → Build and Deployment → Root Directory**). Leave **Include files outside the root directory in the
   Build Step** on: the build copies `../templates`. The repository root's `vercel.json` belongs to the static
   templates and is ignored here.
3. **Storage**: connect the Neon database (sets `DATABASE_URL`) and add a Blob store (sets `BLOB_READ_WRITE_TOKEN`).
4. **Environment variables**: `NEXT_PUBLIC_SITE_URL`, `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`,
   `ADMIN_EMAIL`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and optionally `NEXT_PUBLIC_CONTACT_EMAIL` and `INQUIRY_EMAIL`.
5. **Deploy.** The build log shows what `db:migrate` did: `database is up to date`, or which tables it created and
   seeded. Then add your domain, update `NEXT_PUBLIC_SITE_URL`, add the production redirect URI in Google Cloud, and
   redeploy.
6. Enable **Analytics** and **Speed Insights** in the project. The components are already in the layout.

## How it's built

```
app/
  (site)/              home, work, work/[slug], templates, templates/[slug], pricing, services, about, contact,
                       privacy, terms
  admin/(panel)/       overview, inquiries, projects, templates, services, pricing, testimonials, faqs, settings
  sitemap.ts, robots.ts, opengraph-image.tsx, icon.svg, apple-icon.tsx
components/
  home/                one file per home page section (hero, marquee, template carousel, pricing, process…)
  work/                case cards, project cover (shared-element transition), reveal image
  site/                header, mobile menu, footer, contact form, template and project tiles
  admin/               admin forms and UI
  motion/              smooth scroll, page transition, reduced-motion hook
  ui/                  button, tag, accordion
lib/
  db/                  schema, client, cached public queries, admin queries, seed data, migrations
  actions/             server actions, one file per content type, plus contact and upload
  validation.ts        Zod schemas shared by forms and actions
  motion.ts            motion tokens (durations, easing, spring)
  og.tsx               the shared share-image card
  site.ts              name, role line, form options, price formatting
scripts/sync-templates.mjs
```

- **Caching.** Public reads are `"use cache"` functions tagged per content type (`projects`, `templates`, `pricing`,
  `faqs`, `settings`…). Admin saves call `updateTag`, so the public site updates without a rebuild.
- **Template carousel** (`components/home/template-carousel.tsx`). On large screens with motion allowed, the section
  pins and scroll position picks the slide; it settles on the nearest slide when scrolling stops and releases after
  the last. The rail buttons and arrow keys move between slides, and "Skip templates" jumps past it. Below `lg` it's
  a vertical scroll-snap stack with no pinning; with reduced motion it's a plain list. The mode is chosen by CSS media
  queries, so server and client render the same markup. The deck is one GSAP timeline scrubbed by one pinned
  ScrollTrigger. Lenis runs off GSAP's ticker (`components/motion/smooth-scroll.tsx`), so the two never disagree about
  the scroll position. Snapping uses Lenis's scroll direction, not GSAP's own: GSAP reads the last tiny steps of the
  Lenis ease as scrolling backwards and would pull the deck back a slide. The browser frame and the counter are in
  `components/home/template-frame.tsx`.
- **Motion** animates only `transform` and `opacity`, using the tokens in `lib/motion.ts` (150, 300 and 600 ms; one
  ease-out curve; one spring). The FAQ accordion is the one exception: it animates height, because there's no
  transform-only way to push the rest of the list down as an answer opens.
- **Case studies** are Markdown. Raw HTML in them is ignored.
- **SEO.** Per-page metadata and canonicals, generated share images (home, case studies, templates), a sitemap built
  from the database, and JSON-LD: `ProfessionalService` with an `Offer` per package, and `FAQPage` where the FAQ is
  shown.

### Deviations from the brief

- **Route transitions and the card-to-case-study morph use React's `<ViewTransition>`, not Motion's `layoutId`.**
  With Cache Components, App Router keeps the previous page mounted (hidden), so cross-route `layoutId` and
  `AnimatePresence` exits don't fire reliably. Motion is still used inside pages.
- **`middleware.ts` is `proxy.ts`**, as renamed in Next.js 16.
- **Case-study content is Markdown, not MDX**, because it's stored in the database and edited in the admin.
- **shadcn/ui**: the components are Radix primitives styled directly with the site's tokens (`components/ui/`),
  rather than generated through the shadcn CLI, so only the three that are used exist.
