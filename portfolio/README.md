# StudioVertix: website and quote site

The site for StudioVertix, a web studio that builds websites for local businesses that don't have one yet. Its job is
to turn a visit into a quote request. Visitors browse ready-made designs and past work, see prices and the process,
and send a short form. You manage everything from `/admin`.

The design rationale (palette, type, layout, motion) is in [DESIGN.md](DESIGN.md).

## Stack

| Concern   | Choice                                                                                              |
| --------- | --------------------------------------------------------------------------------------------------- |
| Framework | Next.js 16 (App Router, Cache Components, TypeScript strict)                                        |
| Styling   | Tailwind CSS 4, design tokens as CSS variables in `app/globals.css`                                 |
| Motion    | Motion for component animation, Lenis for smooth scroll, React `<ViewTransition>` for route changes |
| Data      | Neon Postgres via `@neondatabase/serverless`, Drizzle ORM and drizzle-kit                           |
| Forms     | React Hook Form and Zod (shared schemas), Server Actions                                            |
| Email     | Resend (notification to you, auto-reply to the client)                                              |
| Images    | `next/image`, Vercel Blob for uploads                                                               |
| Auth      | Auth.js v5 with Google, restricted to `ADMIN_EMAIL`                                                 |
| Analytics | Vercel Analytics and Speed Insights (loaded only on Vercel)                                         |

## Before you launch: replace the placeholders

Everything below is placeholder content. It's labeled as such on the site.

- [ ] **Projects**: the four seeded case studies (AgLugan, family gift exchange, 3D aeronautics portfolio,
      VertixHub). Replace the text, screenshots, tech list and live links in `/admin/projects`. The "Results" sections
      contain no numbers on purpose: add real ones.
- [ ] **Template descriptions**: `lib/templates.ts`. Check they match how you'd describe each design.
- [ ] **Services and prices**: `/admin/services`. Seed prices are guesses in USD. To change currency, edit
      `currency` in `lib/site.ts`.
- [ ] **About page**: the studio's story and a photo, in `app/(site)/about/page.tsx` (search for `PLACEHOLDER`).
- [ ] **Promises in the copy**: check that you're happy to stand behind "usually within one business day" (contact
      page and auto-reply email), "about 1 week" for a ready-made design, and the process steps in
      `components/site/process-steps.tsx`.
- [ ] **Social links**: Facebook, Instagram and LinkedIn in `site.social` in `lib/site.ts`. Empty ones are hidden.
- [ ] **Testimonials**: none are seeded, and the home page section stays hidden until you add a real one.

## Local setup

Requires Node.js 20 or later.

```bash
npm install
cp .env.example .env.local
```

You have two choices for a local database.

**Option A: no account needed (embedded Postgres).** In `.env.local` set:

```
DATABASE_URL=pglite:./.pglite
```

This runs a real Postgres in-process ([PGlite](https://pglite.dev)), stored in `./.pglite`. It's for local
development only and is never deployed.

**Option B: Neon.** Use a Neon connection string (see the next section). Use a separate Neon branch, not the
production database.

Then start the site:

```bash
npm run dev
```

Before starting, this creates the tables and, in a brand-new database, adds the placeholder content. Open
http://localhost:3000.

**Without any `DATABASE_URL`** the public pages still render using the placeholder content, so you can preview the
design. The contact form and admin explain that no database is connected.

### Useful scripts

| Command                       | What it does                                                                           |
| ----------------------------- | -------------------------------------------------------------------------------------- |
| `npm run dev`                 | Development server (copies the designs and updates the database first)                 |
| `npm run sync-templates`      | Copy the designs from `templates/` without starting anything                           |
| `npm run build` / `npm start` | Production build and server                                                            |
| `npm run typecheck`           | `tsc --noEmit`                                                                         |
| `npm run lint`                | ESLint (Next.js rules and no `any`)                                                    |
| `npm run format`              | Prettier, with class sorting                                                           |
| `npm run db:generate`         | Create a new migration after editing `lib/db/schema.ts`                                |
| `npm run db:migrate`          | Apply new migrations; seed a brand-new database. Runs before every dev start and build |
| `npm run db:seed`             | Add the placeholder projects and services by hand. Safe to re-run: it never overwrites |
| `npm run db:studio`           | Browse the database in Drizzle Studio                                                  |

## Ready-made designs (templates)

The designs live in the repository's `templates/` folder, next to this project. They aren't copied by hand:

- `scripts/sync-templates.mjs` runs before every `npm run dev` and `npm run build`. It copies `../templates/*.html`
  into `public/previews/` (ignored by git), where the site serves them at `/previews/<name>.html`.
- `lib/templates.ts` lists the designs shown on `/templates`, with the trade and a one-line description. The sync
  fails the build if a design listed there has no HTML file, and warns about files that aren't listed yet.
- Thumbnails are 1280×800 screenshots in `public/template-thumbs/<name>.jpg`.

To add a design: put `your-design.html` in `templates/`, save a 1280×800 screenshot of its first screen as
`public/template-thumbs/your-design.jpg`, and add an entry to `lib/templates.ts`. Edits to an existing design's HTML
show up on the next dev run or deploy.

Each design has a preview page (`/templates/<name>`) with desktop and phone views. Its "Use this design" button opens
the quote form with that design already chosen.

## Database (Neon)

The production database is the Neon database connected to the Vercel project. You don't need to create tables by
hand: **every build runs `npm run db:migrate` first** (see `lib/db/migrate.ts`). It:

- applies any migrations in `lib/db/migrations` that haven't run yet, and does nothing if there are none;
- adds the placeholder projects and services only if the database has never been migrated before, so anything you
  delete in the admin stays deleted;
- reads the connection string from `DATABASE_URL`, which the Neon integration sets in Vercel. If you gave the
  integration a custom prefix, the variable is called something else, such as `STORAGE_URL`. In that case, add a
  `DATABASE_URL` variable with the same value.

To work against Neon locally instead of the embedded database, create a branch in the Neon console (branches are free
copies), copy its pooled connection string from **Connect**, and put it in `.env.local` as `DATABASE_URL`.

## Admin sign-in (Google)

1. Go to [Google Cloud Console](https://console.cloud.google.com) → **APIs & Services** → **OAuth consent screen**.
   Set it up as **External**, and add your own Google address as a test user. You can leave it in testing mode,
   since only you sign in.
2. **Credentials** → **Create credentials** → **OAuth client ID** → **Web application**. Add these redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://YOUR-DOMAIN/api/auth/callback/google`
3. Copy the client ID and secret into `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`.
4. Generate `AUTH_SECRET` with `npx auth secret` (or `openssl rand -base64 32`).
5. Set `ADMIN_EMAIL` to the Google address you'll sign in with.

Any other Google account is refused at sign-in. Access is checked three times: by `proxy.ts` before an `/admin`
page loads, inside every admin page, and inside every admin server action.

## Email (Resend)

1. Create an account at [resend.com](https://resend.com) and an API key. Put it in `RESEND_API_KEY`.
2. Under **Domains**, add your domain and the DNS records Resend gives you.
3. Set `RESEND_FROM_EMAIL`, for example `StudioVertix <hello@yourdomain.com>`.

Until a domain is verified, Resend only delivers to your own account, so you'll get notifications but clients won't
get the auto-reply. Inquiries are always saved to the database first: an email failure never loses a lead.

## Deploy to Vercel

The site lives in the `portfolio/` folder of a larger repository, so Vercel has to be told to build from that folder.

1. Push the repository to GitHub.
2. In [Vercel](https://vercel.com/new), import the repository. Before deploying, next to **Root Directory** choose
   **Edit**, select `portfolio` and continue. Vercel then detects Next.js and uses this folder's `package.json`. For an
   existing project, the same setting is under **Settings → Build and Deployment → Root Directory**.
   The repository root's `vercel.json` belongs to the static templates and is ignored by this project. Leave
   **Include files outside the root directory in the Build Step** turned on (it is by default): the build copies the
   designs from the repository's `templates/` folder.
3. **Storage**: connect the **Neon** database (already done if it shows under **Storage**; it sets `DATABASE_URL`), and
   add a **Blob** store (this sets `BLOB_READ_WRITE_TOKEN`).
4. **Environment variables**: add `NEXT_PUBLIC_SITE_URL`, `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`,
   `ADMIN_EMAIL`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL` and, optionally, `NEXT_PUBLIC_CONTACT_EMAIL`.
5. **Deploy**. The build log shows `db:migrate: created the tables in a new database` on the first deploy and
   `database is up to date` after that. Then add your domain under **Settings → Domains**, update `NEXT_PUBLIC_SITE_URL`, add the production
   redirect URI in Google Cloud, and redeploy.
6. **Analytics**: enable **Analytics** and **Speed Insights** in the Vercel project. The components are already in the
   layout.

After schema changes later: edit `lib/db/schema.ts`, run `npm run db:generate` and commit the new file in
`lib/db/migrations/`. The next deploy applies it.

## How it's built

```
app/
  (site)/            public pages: home, templates, templates/[slug], work, work/[slug], services, about, contact
  admin/(panel)/     dashboard, inquiries, projects, services, testimonials (signed in)
  admin/sign-in/     sign-in page
  api/auth/          Auth.js routes
  sitemap.ts, robots.ts, opengraph-image.tsx, icon.svg
components/
  site/              public UI (hero shutter, before/after, price board, contact form…)
  admin/             admin forms and UI
  motion/            smooth scroll, page transitions, reduced-motion hook
  ui/                buttons
lib/
  db/                schema, client, cached public queries, admin queries, seed, migrations
  actions/           server actions (contact, projects, services, testimonials, inquiries, upload)
  validation.ts      Zod schemas shared by forms and actions
  site.ts            name, currency, form options
  templates.ts       the ready-made designs shown on /templates
scripts/
  sync-templates.mjs copies ../templates into public/previews before dev and build
auth.ts, proxy.ts    Auth.js config and the /admin guard
```

- **Caching.** Public data is read through `"use cache"` functions tagged `projects`, `services` and
  `testimonials`. Admin saves call `updateTag`, so the public site updates within a second or so, with no rebuild.
- **Spam and abuse.** The contact form has a hidden honeypot field and drops submissions made faster than a person
  could type. Each IP (stored only as a salted hash) is limited to 3 inquiries per 15 minutes, counted in Postgres,
  so the limit holds across serverless instances.
- **Case studies** are Markdown. Raw HTML in them is ignored, so saved content can't inject scripts.
- **Motion** animates only `transform` and `opacity`, and respects `prefers-reduced-motion`. With reduced motion,
  the hero opens immediately, the before/after becomes two static screens side by side, Lenis is off and route
  transitions are disabled.

### Changes from the original brief

- **Route transitions use React's `<ViewTransition>`, not Motion's `AnimatePresence` and `layoutId`.** In Next.js 16
  with Cache Components, the previous page is kept mounted (hidden) instead of unmounted, so `AnimatePresence` exit
  animations and cross-route `layoutId` don't fire reliably. `<ViewTransition>` is the framework's supported way to
  do the same things: the page fade, and the shared morph from a project card's image to the case-study hero. Motion
  is still used for everything inside pages.
- **`middleware.ts` is now `proxy.ts`.** Next.js 16 renamed it.
- **The `inquiries` table has two extra columns**: `is_read` (for the inbox's read/unread) and `ip_hash` (for rate
  limiting).
- **Case-study content is Markdown, not MDX.** It's safer to store in a database and edit in the admin.
