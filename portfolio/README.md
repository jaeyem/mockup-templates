# StudioVertix: studio site and template showcase

The site for StudioVertix, a small web studio that builds websites and web apps for businesses in
the US and Australia. It shows selected work and the ready-made templates with a live preview of each, states prices
(in US dollars) and the process up front, and turns a visit into a short message. Content is managed from `/admin`.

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
| Email     | Resend with React Email templates (`emails/`): inquiries, account emails, notifications               |
| Images    | `next/image`, Vercel Blob for admin uploads and client files                                          |
| Auth      | Better Auth (Drizzle adapter): email and password, email links, Google, two-factor; admin and client  |
| Security  | Honeypot, minimum fill time, Postgres-backed rate limit (3 per 15 minutes per hashed IP)              |
| Analytics | Vercel Analytics and Speed Insights (loaded only on Vercel)                                           |
| Icons     | Lucide                                                                                                |
| Legal     | MDX (`@next/mdx`, `rehype-slug`) in `content/legal/`                                                  |
| Tests     | Playwright (`tests/`)                                                                                 |

## Before you launch: replace the placeholders

Placeholder content is labeled as such on the site. Everything here is editable in `/admin` unless a file is named.

- **Projects** (`/admin/projects`): none are seeded, so `/work` says client projects are on the way and points to the
  templates, and the home page leaves out the selected-work section. Add a case study when a client project goes live.
  Its **Result** field is shown in orange on the case card: only put a number there if you measured it.
- [ ] **Prices** (`/admin/pricing`): Starter $300, Business $650, Custom web app from $1,200, Care plan $25/month, all
      in US dollars. Australian visitors see them converted automatically (see **Region: US or Australia**). The
      payment terms line is `paymentTerms` in `lib/site.ts`.
- [ ] **FAQ** (`/admin/faqs`): eight seeded answers. Check every promise in them (timelines, revisions, hosting).
- [ ] **Template descriptions and features** (`/admin/templates`).
- [ ] **Services** (`/admin/services`): names, descriptions and images.
- [ ] **Team** (`/admin/team`): the two founders, with photos in `public/team/`. The story on `/about` is in
      `app/(site)/about/page.tsx`; the one-line version on the home page is in `components/home/about-teaser.tsx`.
- [ ] **Settings** (`/admin/settings`): availability badge, public email, social links (GitHub included; empty links
      are hidden).
- [ ] **Privacy and Terms** (`content/legal/privacy.mdx`, `content/legal/terms.mdx`): plain-language drafts, not
      legal advice. Fill in `[business location]` and `[jurisdiction]` in `lib/legal.ts` and have both checked. Retention periods live in `lib/legal.ts` too, and
      `lib/retention.ts` enforces them (see **Privacy housekeeping**).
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
previewed. Sign-up, the project form and admin need one.

### Scripts

| Command                       | What it does                                                               |
| ----------------------------- | -------------------------------------------------------------------------- |
| `npm run dev`                 | Development server (syncs templates and migrates first)                    |
| `npm run build` / `npm start` | Production build and server (also syncs and migrates first)                |
| `npm run sync-templates`      | Copy `../templates/*.html` into `public/previews/`                         |
| `npm run typecheck`           | `tsc --noEmit`                                                             |
| `npm run test:e2e`            | Playwright tests against the production server (run `npm run build` first) |
| `npm run lint`                | ESLint                                                                     |
| `npm run format`              | Prettier, with Tailwind class sorting                                      |
| `npm run db:generate`         | Create a migration after editing `lib/db/schema.ts`                        |
| `npm run db:migrate`          | Apply pending migrations and seed any table they create                    |
| `npm run db:seed`             | Add the placeholder content by hand. Safe to re-run: it never overwrites   |
| `npm run db:studio`           | Browse the database in Drizzle Studio                                      |

To try the client dashboard locally, give a test client a sample project (it refuses to run against anything but
the embedded database unless `ALLOW_DEMO_SEED=1` is set):

```bash
npx tsx lib/db/seed-demo-client.ts client@example.com "A-long-password-1"
```

With `MAIL_OUTBOX=.mail-outbox` and no Resend key, every email (sign-up confirmations, sign-in links, password
resets) is written to that folder as JSON, so you can open the links without a mail provider.

## Database (Neon)

The production database is the Neon database connected to the Vercel project; the integration sets `DATABASE_URL`.
If you gave the integration a custom prefix (so the variable is called, say, `STORAGE_URL`), add a `DATABASE_URL`
variable with the same value.

To work against Neon locally, create a branch in the Neon console, copy its pooled connection string from **Connect**
and put it in `.env.local`.

### Tables

| Table                                                                    | Holds                                                                                        |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| `projects`                                                               | Case studies: summary, Markdown content, category, platform, tech stack, result, images      |
| `templates`                                                              | Showcase templates: business type, description, features, price, screenshot, preview address |
| `services`                                                               | Name, description, image, order                                                              |
| `pricing_packages`                                                       | USD price, "from" flag, one-time or monthly, features, highlight                             |
| `team_members`                                                           | Name, role, photo, short bio, order, shown or hidden (the founder cards on `/about`)         |
| `testimonials`                                                           | Real client quotes only, with optional photo and project link                                |
| `faqs`                                                                   | Question, answer, order                                                                      |
| `site_settings`                                                          | One row: availability badge on/off and text, public email, social links                      |
| `inquiries`                                                              | Project requests, with optional package and template, status, notes, read flag, account      |
| `user`, `session`, `account`, `verification`, `two_factor`, `rate_limit` | Better Auth's tables (`lib/db/auth-schema.ts`, generated)                                    |
| `client_projects`, `project_milestones`                                  | A client's project: stage, progress, staging link, dates, revision rounds                    |
| `project_files`                                                          | Client uploads, deliverables we share, and message attachments                               |
| `messages`, `revision_requests`                                          | Project threads, and change and support requests                                             |
| `invoices`, `care_plans`                                                 | Invoices in USD (kept when an account is deleted), and care plan status                      |
| `notifications`, `notification_preferences`, `saved_templates`           | The bell, email choices, hearted templates                                                   |
| `activity_log`                                                           | Sign-ins, failed attempts and security changes (deleted after 12 months)                     |

### Migrations

**Every build runs `npm run db:migrate` first** (`lib/db/migrate.ts`). It:

1. notes which content tables already exist;
2. applies the migrations in `lib/db/migrations` that haven't run yet (nothing, if none are pending);
3. adds placeholder content **only to tables that step 2 created**;
4. deletes the four placeholder case studies earlier versions seeded (AgLugan, family gift exchange, aeronautical
   3D portfolio, VertixHub), but only while they still carry the placeholder note or placeholder screenshots, and
   moves services that used those screenshots onto template thumbnails;
5. applies the retention rules (see **Privacy housekeeping**).

So a brand-new database gets all the placeholder content; an existing database that gains a new table (as when this
redesign added `templates`, `pricing_packages`, `faqs` and `site_settings`) gets content for that table only; and
anything you've edited or deleted in existing tables is never touched. Migration `0002` also fills the new
`platform`, `result_stat` and service `image` columns for the four placeholder projects and the original services,
only where those are still empty. Migration `0004` adds `team_members` (seeded with the two founders), the A$ price
and the time zone, makes an empty preview address mean "the built-in demo", and clears browser-bar labels that still
said `studiovertix.com`. Migration `0005` drops the old peso price column, and `0006` drops the hand-entered A$
price and the time zone setting, which the region switch replaced. Migration `0007` adds accounts (Better Auth's
tables) and the client workspace tables.

Better Auth's tables are generated by its CLI from a small config that mirrors the real one. After changing plugins or
user fields in `lib/auth/server.tsx`, update `scripts/auth-schema.config.ts` to match, then:

```bash
npx auth@1.7.30 generate --config scripts/auth-schema.config.ts --output lib/db/auth-schema.ts --yes
npm run db:generate
```

After a schema change: edit `lib/db/schema.ts`, run `npm run db:generate`, and commit the new file in
`lib/db/migrations/`. The next deploy applies it.

## Templates

The template HTML lives in the repository's `templates/` folder, next to this project.

- `scripts/sync-templates.mjs` runs before every dev start and build. It copies `../templates/*.html` into
  `public/previews/` (ignored by git), served at `/previews/<slug>.html`, and writes the list of demos it copied to
  `lib/template-demos.json`. It fails the build if a seeded template has no HTML file or no screenshot, and warns
  about HTML files that aren't seeded.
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
  in the fake browser bar (empty shows `<your domain>/preview/<slug>`). Both are set in the admin.

To add a template: put `your-slug.html` in `templates/`, add `public/template-shots/your-slug.jpg` (or upload the
screenshot in the admin instead), then create it in `/admin/templates` and leave the preview address empty.

### Live preview

Every "Live preview" button (home carousel, `/templates`, each template's page) opens **`/preview/<slug>`**: the demo
full screen in a frame, with a slim bar to switch Desktop / Tablet / Mobile (on large screens), "Use this template",
"Close preview" (back to where you were) and a button to hide the bar. These pages have no site header or footer
(`app/(preview)/`). The frame shows a skeleton while the demo loads and swaps in the screenshot, with "Try again", if
it hasn't loaded after 8 seconds. An unknown slug gets a designed 404.

Where the preview goes is decided in one place, `lib/previews.ts`, from the template's **Live preview address**:

| Address in the admin         | "Live preview" opens                                            |
| ---------------------------- | --------------------------------------------------------------- |
| empty                        | `/preview/<slug>`, framing `/previews/<slug>.html`              |
| `/previews/other-name.html`  | `/preview/<slug>`, framing that file                            |
| `https://…`                  | that site, in a new tab                                         |
| a demo file that isn't there | nothing: the button reads "Preview coming soon" and is disabled |

The admin refuses to publish a template whose preview is missing or whose external address doesn't answer, and the
templates list marks it **Preview missing**. `/preview/*` and `/previews/*` may only be framed by this site
(`frame-ancestors 'self'`, `X-Frame-Options: SAMEORIGIN`; see `next.config.ts`).

`tests/live-preview.spec.ts` clicks "Live preview" on the first and last carousel slide and the first and last
`/templates` tile, at desktop and phone sizes, and checks the preview page and its demo load. Run it with
`npm run build && npm run test:e2e` (it starts `npm start` on port 3200, or set `BASE_URL` to test a running server).

"Use this template" opens `/contact?template=<slug>`, and the pricing buttons open `/contact?package=<id>`. The form
arrives with that choice filled in, and the inquiry records it.

## Accounts and sign-in

Accounts run on [Better Auth](https://better-auth.com) (`lib/auth/server.tsx`), stored in the same database. There are
two roles: **client** (everyone who signs up or is invited) and **admin** (the team).

- **Sign-in methods**: email and password, a one-time email link, and Google (when configured). Two-factor
  authentication (authenticator app plus backup codes) is optional for clients and **required for admins**.
- **Pages**: `/signup`, `/login`, `/forgot-password`, `/reset-password`, `/two-factor`, `/verify-email` and
  `/invite/[token]` (the "Set your password" page a client gets when we start their project).
- **Start a project** needs an account. Every "Start a project" and "Use this template" button leads to `/contact`,
  which, signed out, is a sign-up form; confirming the email opens the project form at `/dashboard/start`, with a
  picked template or package (`?template=`, `?package=`) still filled in. Signed in, `proxy.ts` sends `/contact`
  straight there. A request is tied to the account and its email, and shows under Your requests on the overview.
  The header shows **Sign in** (or **Your dashboard** / **Admin** once signed in), and the footer has a Clients column.
- **Protection**: `proxy.ts` sends signed-out visitors to `/login`; every dashboard and admin page, route and
  action checks the role and that the record belongs to the signed-in account (another client's project is a 404).
  Sign-in, sign-up and email requests are rate-limited, and five wrong passwords pause sign-in for that email for 15
  minutes. The session cookie (`sv.session_token`) is httpOnly and SameSite=Lax, lasts 30 days and is renewed daily
  while in use. Clients can see their devices and sign them out in Settings.

**Setup**

1. Generate `BETTER_AUTH_SECRET` with `openssl rand -base64 32` (an existing `AUTH_SECRET` also works).
2. Set `ADMIN_EMAIL` to the team's address. Every deploy creates that account with the admin role (or promotes it).
   It starts without a password: open `/login`, choose **Forgot your password?**, set one from the email, and set up
   two-factor when asked. Admins can only sign in with a password and an authenticator code; Google and email links
   are refused for admin accounts, because they would skip the code.
3. Optional, for **Continue with Google**: in [Google Cloud Console](https://console.cloud.google.com) →
   **APIs & Services**, set up the **OAuth consent screen** (External), then **Credentials** → **OAuth client ID** →
   **Web application** with these redirect URIs, and put the ID and secret in `GOOGLE_CLIENT_ID` and
   `GOOGLE_CLIENT_SECRET`. Without them, the Google button is hidden.
   - `http://localhost:3000/api/auth/callback/google`
   - `https://YOUR-DOMAIN/api/auth/callback/google`

Account emails (confirm your email, sign-in links, password resets, invites, notifications) go through Resend, so set
that up too. Coming from Auth.js: the old Google-only admin sign-in is gone; the `ADMIN_EMAIL` account carries over
as described in step 2.

## Email (Resend)

1. Create an API key at [resend.com](https://resend.com) and put it in `RESEND_API_KEY`.
2. Under **Domains**, add your domain and its DNS records.
3. Set `RESEND_FROM_EMAIL`, for example `StudioVertix <hello@studiovertix.com>`.

New inquiries are emailed to **janmichael@studiovertix.com** (set `INQUIRY_EMAIL` to change it), with the sender's
address as reply-to. The confirmation sent to the client has the studio inbox as its reply-to.

Until studiovertix.com is verified in Resend, Resend only delivers to the address on your Resend account, so neither
the notifications nor the confirmations reach anyone else. Inquiries are saved before any email is sent, so an email
failure never loses a message.

## Region: US or Australia

Visitors choose **US** or **AU** with the switch in the footer (and above the prices). The first guess comes from the
device's time zone: an Australian zone picks AU, anything else US. The choice is kept in the browser's localStorage.

- **Prices** are entered in US dollars. With AU chosen, every price on the site (carousel, template tiles and pages,
  pricing) shows in Australian dollars, rounded to the nearest A$5, with "Converted from US$… at today's rate" under
  the pricing amounts. The rate is the European Central Bank's, fetched by the server from
  [Frankfurter](https://frankfurter.dev) (free, no key) and cached for a day (`lib/exchange-rate.ts`). If it can't be
  reached, prices simply stay in US dollars.
- **The footer clock** shows the time in the visitor's own zone when it's in the chosen region (say, Perth), or in
  New York / Sydney otherwise.

Pages are rendered for the US and switch on the visitor's device, so caching is unaffected. The share images, the
sitemap's structured data and the contact form's budget ranges stay in US dollars. The logic is in `lib/region.ts`
and `components/site/region.tsx`; `tests/region.spec.ts` covers it.

## Privacy housekeeping

The Privacy Policy promises how long things are kept; `lib/retention.ts` keeps that promise, using the periods in
`lib/legal.ts` (the policy reads the same numbers):

- the hashed IP stored with an inquiry (for the rate limit) is cleared after 24 hours;
- inquiries that didn't become projects (any status but "won") are deleted after 24 months;
- the account security log is deleted after 12 months, and expired sessions and email links are removed.

Clients can download everything in their account (Settings → **Download my data**, a JSON file) and delete their
account themselves (Settings → **Delete account**). Deleting removes the profile, projects, messages, files, requests
and security log; invoices are kept for 7 years for tax records, no longer linked to the account.

It runs after each contact-form submission and on every deploy (`db:migrate`). Requests about personal data go to
`PRIVACY_EMAIL`, or the inquiry address if that's unset.

## Deploy to Vercel

The site lives in the `portfolio/` folder of a larger repository.

1. Push the repository to GitHub.
2. Import it in [Vercel](https://vercel.com/new). Set **Root Directory** to `portfolio` (for an existing project:
   **Settings → Build and Deployment → Root Directory**). Leave **Include files outside the root directory in the
   Build Step** on: the build copies `../templates`. The repository root's `vercel.json` belongs to the static
   templates and is ignored here.
3. **Storage**: connect the Neon database (sets `DATABASE_URL`) and add a Blob store (sets `BLOB_READ_WRITE_TOKEN`).
4. **Environment variables**: `NEXT_PUBLIC_SITE_URL`, `BETTER_AUTH_SECRET`, `ADMIN_EMAIL`, `RESEND_API_KEY`,
   `RESEND_FROM_EMAIL`, and optionally `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `BLOB_CLIENT_FILES_ACCESS`,
   `NEXT_PUBLIC_CONTACT_EMAIL`, `INQUIRY_EMAIL`, `PRIVACY_EMAIL`. Leave `MAIL_OUTBOX` and `PAYMENTS_ENABLED` unset.
5. **Deploy.** The build log shows what `db:migrate` did: `database is up to date`, or which tables it created and
   seeded. Then add your domain, update `NEXT_PUBLIC_SITE_URL`, add the production redirect URI in Google Cloud, and
   redeploy.
6. Enable **Analytics** and **Speed Insights** in the project. The components are already in the layout.

**Check which project serves this app.** The Vercel project `vertixstudios` (vertixstudios.vercel.app) currently
deploys the repository root, which is the static template gallery (`index.html` and the root `vercel.json`), not
this app: `/templates`, `/about` and `/preview/*` 404 there. Point that project's Root Directory at `portfolio`, or
use the project that already does.

## How it's built

```
app/
  (site)/              home, work, work/[slug], templates, templates/[slug], pricing, services, about, contact,
                       privacy, terms
  (preview)/preview/[slug]   full-screen template preview: no site header or footer
  admin/(panel)/       overview, inquiries, projects, templates, services, pricing, team, testimonials, faqs,
                       settings
content/legal/         privacy.mdx, terms.mdx
mdx-components.tsx     heading anchors, links and "The short version" box for the legal pages
  sitemap.ts, robots.ts, opengraph-image.tsx, icon.svg, apple-icon.tsx
components/
  home/                one file per home page section (hero, marquee, template carousel, pricing, process…)
  work/                case cards, project cover (shared-element transition), reveal image
  site/                header, mobile menu, footer, project form, template and project tiles, live-preview link,
                       team cards, legal page layout
  preview/             the preview page's frame and bar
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
  previews.ts          where each template's "Live preview" goes
  legal.ts, retention.ts   legal settings and retention periods, and the job that applies them
scripts/sync-templates.mjs
tests/                 Playwright
```

- **Caching.** Public reads are `"use cache"` functions tagged per content type (`projects`, `templates`, `pricing`,
  `faqs`, `settings`…). Admin saves call `updateTag`, so the public site updates without a rebuild.
- **Template carousel** (`components/home/template-carousel.tsx`). On large screens with motion allowed, the section
  pins and scroll position picks the slide; it settles on the nearest slide when scrolling stops and releases after
  the last. The rail buttons and arrow keys move between slides, and "Skip templates" jumps past it. Below `lg` it's
  a vertical scroll-snap stack with no pinning; with reduced motion it's a plain list. The mode is chosen by CSS media
  queries, so server and client render the same markup. The deck is a tall track with a sticky stage: Motion's
  `useScroll` reads the position through the track, and every slide's frame, text lines and glow are `useTransform`s
  of it. Lenis runs off Motion's frame loop (`components/motion/smooth-scroll.tsx`), so the two never disagree about
  the scroll position. Snapping waits for Lenis to stop and uses its scroll direction. The browser frame and the
  counter are in `components/home/template-frame.tsx`.
- **Motion** animates only `transform`, `opacity` and `clip-path`, using the tokens and reveal variants in
  `lib/motion.ts` (150, 300 and 600 ms; one ease-out curve; one spring). Components use `m` under one `LazyMotion`
  with `domAnimation` (strict); `components/motion/layout-motion.tsx` fetches the layout features after the page is
  interactive. `MotionConfig reducedMotion="user"` turns every transform into a jump and keeps the fades, so most
  components need no reduced-motion branch. Where the preference changes markup, use `usePrefersReducedMotion`
  (hydration-safe), not Motion's `useReducedMotion`. The FAQ opens with a clip-path unroll while the questions
  below move with a layout (transform) animation. The case-card cover morphs into the case study with React's
  `ViewTransition` (`layoutId` can't survive a route change in the App Router).
- **Case studies** are Markdown. Raw HTML in them is ignored.
- **Legal pages** are MDX files read at build time. The table of contents is built from their `##` headings
  (`lib/legal-toc.ts`), every heading gets an anchor link, and "Last updated" and the effective date come from each
  file's `meta` export.
- **Footer** (`components/site/footer.tsx`): a call to action, three link columns and a contact column (email with a
  Copy button, socials, availability), the oversized wordmark that rises once when it first scrolls into view, and a
  bottom bar with the US / AU switch, a clock for the chosen region and a smooth back-to-top.
- **SEO.** Per-page metadata and canonicals, generated share images (home, case studies, templates), a sitemap built
  from the database, and JSON-LD: `ProfessionalService` with an `Offer` per package, and `FAQPage` where the FAQ is
  shown.

### Deviations from the brief

- **Route transitions and the card-to-case-study morph use React's `<ViewTransition>`, not Motion's `layoutId`.**
  With Cache Components, App Router keeps the previous page mounted (hidden), so cross-route `layoutId` and
  `AnimatePresence` exits don't fire reliably. Motion is still used inside pages.
- **`middleware.ts` is `proxy.ts`**, as renamed in Next.js 16.
- **Case-study content is Markdown, not MDX**, because it's stored in the database and edited in the admin.
- **Template demos stay as HTML files framed at `/preview/<slug>`**, rather than being rebuilt as React pages. They
  are the same files clients receive, so the preview shows exactly what they buy.
- **No Turnstile/CAPTCHA**: spam is handled by the hidden field, the minimum fill time and the rate limit, and the
  Privacy Policy describes only those.
- **shadcn/ui**: the components are Radix primitives styled directly with the site's tokens (`components/ui/`),
  rather than generated through the shadcn CLI, so only the three that are used exist.
