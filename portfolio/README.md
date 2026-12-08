# Kennely Ray Bucang: portfolio and quote site

A portfolio for a developer who builds websites for businesses that don't have one yet. Its job is to turn a visit
into a quote request. Visitors browse real work, see prices and the process, and send a short form. You manage
everything from `/admin`.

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
- [ ] **Services and prices**: `/admin/services`. Seed prices are guesses in USD. To change currency, edit
      `currency` in `lib/site.ts`.
- [ ] **About page**: your story and photo, in `app/(site)/about/page.tsx` (search for `PLACEHOLDER`).
- [ ] **Promises in the copy**: check that you're happy to stand behind "usually within one business day" (contact
      page and auto-reply email) and the process steps in `components/site/process-steps.tsx`.
- [ ] **Social links**: `site.social` in `lib/site.ts`.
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

**Option B: Neon.** Use your Neon connection string (see the next section).

Then create the tables, add the placeholder content and start the site:

```bash
npm run db:migrate
npm run db:seed
npm run dev
```

Open http://localhost:3000.

**Without any `DATABASE_URL`** the public pages still render using the placeholder content, so you can preview the
design. The contact form and admin explain that no database is connected.

### Useful scripts

| Command                       | What it does                                                                   |
| ----------------------------- | ------------------------------------------------------------------------------ |
| `npm run dev`                 | Development server                                                             |
| `npm run build` / `npm start` | Production build and server                                                    |
| `npm run typecheck`           | `tsc --noEmit`                                                                 |
| `npm run lint`                | ESLint (Next.js rules and no `any`)                                            |
| `npm run format`              | Prettier, with class sorting                                                   |
| `npm run db:generate`         | Create a new migration after editing `lib/db/schema.ts`                        |
| `npm run db:migrate`          | Apply migrations to the database in `DATABASE_URL`                             |
| `npm run db:seed`             | Insert placeholder projects and services. Safe to re-run: it never overwrites. |
| `npm run db:studio`           | Browse the database in Drizzle Studio                                          |

## Neon setup

1. Create a free account at [neon.tech](https://neon.tech) and create a project. Choose the region closest to your
   Vercel region (Vercel's default is `iad1`, Washington D.C., so pick US East).
2. In the project dashboard, choose **Connect**, keep **Pooled connection** on, and copy the connection string.
3. Put it in `.env.local` as `DATABASE_URL`, then run:

   ```bash
   npm run db:migrate
   npm run db:seed
   ```

Tip: Neon branches are free. Create a `dev` branch for local work and keep `main` for production.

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
3. Set `RESEND_FROM_EMAIL`, for example `Kennely Ray Bucang <hello@yourdomain.com>`.

Until a domain is verified, Resend only delivers to your own account, so you'll get notifications but clients won't
get the auto-reply. Inquiries are always saved to the database first: an email failure never loses a lead.

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. In [Vercel](https://vercel.com/new), import the repository. The framework is detected automatically.
3. **Storage**: add a **Neon** database from the Vercel Marketplace (this sets `DATABASE_URL`), or paste your existing
   Neon string. Then add a **Blob** store (this sets `BLOB_READ_WRITE_TOKEN`).
4. **Environment variables**: add `NEXT_PUBLIC_SITE_URL`, `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`,
   `ADMIN_EMAIL`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL` and, optionally, `NEXT_PUBLIC_CONTACT_EMAIL`.
5. Run the migrations against the production database once, from your machine:

   ```bash
   DATABASE_URL="your production string" npm run db:migrate
   DATABASE_URL="your production string" npm run db:seed
   ```

6. **Deploy**. Then add your domain under **Settings → Domains**, update `NEXT_PUBLIC_SITE_URL`, add the production
   redirect URI in Google Cloud, and redeploy.
7. **Analytics**: enable **Analytics** and **Speed Insights** in the Vercel project. The components are already in the
   layout.

After schema changes later: edit `lib/db/schema.ts`, run `npm run db:generate`, commit the new file in
`lib/db/migrations/`, and run `npm run db:migrate` against each database.

## How it's built

```
app/
  (site)/            public pages: home, work, work/[slug], services, about, contact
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
auth.ts, proxy.ts    Auth.js config and the /admin guard
```

- **Caching.** Public data is read through `"use cache"` functions tagged `projects`, `services` and
  `testimonials`. Admin saves call `updateTag`, so the public site updates immediately with no rebuild.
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
