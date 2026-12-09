# Design plan: StudioVertix

## Subject, audience, job

- **Subject:** StudioVertix, a small web studio that gets local businesses their first website. Most of them are
  trades and home services: plumbers, roofers, electricians, HVAC, cleaners, landscapers, mechanics. Clients either
  start from one of 14 ready-made designs (the `templates/` folder) or have a site built around how they work.
- **Audience:** owner-operators. Not technical, usually reading on a phone between jobs, wary of agencies.
- **Job:** get them to pick a design or ask for a quote.

## The idea: fleet livery

A trade business already advertises on the side of its van: one strong color panel, a stripe, and heavy slanted
lettering you can read from across the street. StudioVertix's site is lettered like a van. The vertex in the name is
the point where the livery stripe bends upward. It's the logo, and it's the one decorative device on the site (the
hero stripe).

The hero keeps the roll-up shutter from the first version, now a garage door over a plumber's site: the door rolls
up and the status flips from "Not online" to "Live". It's still the one orchestrated moment.

### Why the revamp

The first version read as pastel: a blue-grey page tint, pale pink, lavender and sky-blue project covers, and a cream
bakery in the hero. Everything here is either full strength or neutral. There are no tints.

## Color

| Name          | Hex       | Role                                                                 |
| ------------- | --------- | -------------------------------------------------------------------- |
| Fleet blue    | `#1D3FD8` | The van panel: hero field and logo. White text on it is 7.6:1        |
| Hi-vis orange | `#FF5B14` | Actions only (buttons) and the hero stripe. Navy text on it is 5.9:1 |
| Night navy    | `#0A1230` | Text, dark bands, footer, screen frames. 18.4:1 on white             |
| White         | `#FFFFFF` | Page                                                                 |
| Concrete      | `#ECEEF1` | Alternate sections, borders. A neutral grey with no blue in it       |
| Steel         | `#4B5262` | Secondary text. 7.8:1 on white, 6.7:1 on concrete                    |
| Go green      | `#0A7A44` | "Live" and success only                                              |

Orange is never used for text on white (3.1:1). Focus rings are navy on light backgrounds and white on blue and navy.

### Night shift (dark theme)

The van after dark, tuned rather than inverted. It follows the device setting until the visitor uses the toggle in the
header, which remembers the choice. A small script in `app/layout.tsx` sets the theme before first paint, so there is
no flash.

| Name           | Hex       | Role                                                                                |
| -------------- | --------- | ----------------------------------------------------------------------------------- |
| Night page     | `#090E1F` | Page. Deep navy, not black                                                          |
| Night concrete | `#121A33` | Alternate sections                                                                  |
| Band navy      | `#151D42` | Footer, final CTA, admin sidebar: a step above the page so they still read as bands |
| Cool white     | `#ECEFF7` | Text. 17:1 on the page                                                              |
| Night steel    | `#AAB2C5` | Secondary text. 8:1 on night concrete                                               |
| Fleet blue     | `#1B38C8` | Hero panel, pulled down a step so it doesn't glare                                  |
| Go green       | `#3ECB85` | "Live" and success, lifted for the dark page                                        |

Orange stays the same, and text on orange stays navy in both themes. Blue and navy bands and the mock client screens
(the phones in the before/after, template previews) keep their light-theme colors: a client's website looks the same
whatever theme you browse ours in.

## Type

One family: **Archivo** (variable width), so the lettering can be pulled narrow like van vinyl.

| Role    | Setting                                  | Why                                                 |
| ------- | ---------------------------------------- | --------------------------------------------------- |
| Display | Italic, width 62, weight 900, leading .9 | Van lettering: slanted, heavy, readable at a glance |
| Heading | Upright, width 80, weight 800            | Section and card titles                             |
| Body    | Width 100, weight 400, 18px, leading 1.6 | Plain and calm under loud headlines                 |

Scale: major third (1.25). Body lines stay under 68 characters.

## Layout

```
┌ header (white) ─ [◤ StudioVertix]      Templates  Work  Services  About  [Get a quote] ┐
├──────────────────────────── FLEET BLUE ────────────────────────────────────────────────┤
│ YOUR BUSINESS,                    ┌ browser ─────────────────────┐                     │
│ OPEN ONLINE.   (slanted)          │ garage door rolls up on       │                     │
│ What we do, in two lines.         │ Reyes Plumbing → "Live"       │                     │
│ [Get a free quote]  Browse designs└───────────────────────────────┘                     │
│ ═════════ orange stripe climbs to a vertex behind the browser ═════════                 │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ What a customer sees (sticky phone, scroll swaps "no website" for "with a website")   │
├── concrete ────────────────────────────────────────────────────────────────────────────┤
│ Start from a ready-made design     [screen] [screen] [screen] [screen]                 │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Recent work (7/5 asymmetric grid) · Pricing price board · How it works 1→4             │
├── navy ────────────────────────────────────────────────────────────────────────────────┤
│ Let's get your business online.                                   [Get a free quote]   │
└ footer (navy) ─────────────────────────────────────────────────────────────────────────┘
```

Content is left-aligned throughout. Corners are tight (4px controls, 8px screens): signage has hard edges.

## Pages

- **Home, Work, case study, Services, About, Contact** as before, rebranded and restyled.
- **Templates** (`/templates`): the 14 ready-made designs, filterable by trade. Each opens a preview page
  (`/templates/[slug]`) with the live design in a desktop or phone frame and a "Use this design" button that starts a
  quote with that design filled in.

## Principles

1. **Letter it like a van.** Big, slanted, readable in a second. Then get out of the way.
2. **Orange means "press this".** Buttons and the one stripe. Nothing else is orange.
3. **Show them their own world.** Search results for "plumber near me", a call button, real templates for their trade.
   Technical words only appear in a case study's "Built with" list.

## Review against generic defaults (what changed)

| First instinct                                           | Why it's a default                                                | Revised to                                                                       |
| -------------------------------------------------------- | ----------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Navy and orange with a photo hero and a gradient overlay | It's how most contractor sites look, including half our templates | A flat blue van panel, slanted lettering and one stripe. No photos, no gradients |
| Template gallery as rounded cards with shadows           | SaaS card kit                                                     | Screens in thin navy frames, captions underneath, no boxes or shadows            |
| Pastel tints for variety between sections                | What made v1 feel soft                                            | White, concrete and navy only. Color comes from blue, orange and the work        |
| "TEMPLATES", "PRICING" eyebrows over headings            | Template chrome                                                   | None. Headings say what the section is, in sentence case                         |
| Numbered markers on templates and services               | Numbering without a sequence                                      | Numbers only on "How it works"                                                   |
| "→" after links                                          | Template chrome                                                   | Labels say what happens; no arrows                                               |
| Fade-up on every section                                 | Scattered motion                                                  | One load sequence, one scroll-linked before/after                                |

## Self-critique (after the build)

Screenshots are in [docs/screenshots](docs/screenshots). The hero sequence is `hero-150ms.png` through
`hero-2400ms.png`.

### Removed accessory

**Drop shadows on the hero browser and the before/after phones.** They came over from the first version. On the flat
blue panel they made the browser look like a floating card, which is the SaaS look this plan rejects, and they
contradicted "screens in thin navy frames, no shadows". The frames now sit flat on the color, like vinyl on a van door.

### What I changed after reviewing screenshots

| Found                                                                                                                                              | Fix                                                                                           |
| -------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Display type at width 68 didn't read as condensed lettering, and the headline wrapped to four lines, pushing the button below the fold at 1280×800 | Width 62 (Archivo's narrowest) and a smaller maximum size: three lines, button above the fold |
| The tablet hero (768px) squeezed the browser into half the width, cramping its text                                                                | The hero stacks until 1024px, and the stripe switches shape at the same breakpoint            |
| The desktop template preview was only ~1,120px wide, so templates showed their tablet layout (hamburger menu)                                      | The preview renders at 1440px and scales down to fit, so it shows the real desktop layout     |
| The prefilled quote message read "the Plumbing, design 2 design"                                                                                   | "I'd like to use Plumbing, design 2."                                                         |
| The "Live" green on white was 4.4:1                                                                                                                | Darkened to 5.4:1                                                                             |
| Orange focus rings would vanish on the blue panel (2.4:1)                                                                                          | Focus rings are white on blue and navy                                                        |

### Lighthouse (mobile, production build, local)

| Page                  | Performance | Accessibility | Best practices | SEO |
| --------------------- | ----------- | ------------- | -------------- | --- |
| `/`                   | 100         | 100           | 100            | 100 |
| `/templates`          | 98          | 100           | 100            | 100 |
| `/templates/plumbing` | 97          | 100           | 100            | 100 |
| `/work`               | 98          | 100           | 100            | 100 |
| `/work/aglugan`       | 100         | 100           | 100            | 100 |
| `/services`           | 100         | 100           | 100            | 100 |
| `/about`              | 100         | 100           | 100            | 100 |
| `/contact`            | 100         | 100           | 100            | 100 |

### Checked against the original brief

These were in the brief and missing from the first two versions. They're now in:

| Brief asked for                                            | Now                                                                                  |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Dark mode with its own palette, toggleable, follows system | Night shift palette above; toggle in the header on every screen size                 |
| Frosted-glass header on scroll                             | Solid at the top, frosted once you scroll. Only the opacity of a layer animates      |
| Active-page indicator that animates between links          | One shared underline (`layoutId`) that slides to the new page                        |
| Sticky "Get a quote" button on mobile                      | Appears after the hero, within thumb reach; hidden on the contact page               |
| One icon set                                               | Lucide, stroke 2.25–2.5. The logo, stripe and hero illustration stay custom drawings |
| Shared motion tokens                                       | `lib/motion.ts` (durations, ease-out, spring), matching the CSS easing variables     |
| Branded scrollbar, Apple touch icon                        | Scrollbar in steel on concrete; `app/apple-icon.tsx`                                 |

Where the build departs from the brief on purpose:

- **Blueprint concept and personal branding:** replaced at your request by the StudioVertix fleet-livery identity.
  The JSON-LD is `ProfessionalService` only, since there is no longer a person to describe.
- **shadcn/ui (Radix):** not used. The site has no dialogs, dropdowns or custom selects; the menu, filters and form
  use native elements, which are accessible without a component library. Add Radix if one of those comes along.
- **Cloudflare Turnstile:** the brief allowed "Turnstile or a honeypot". The form uses a honeypot, a minimum fill
  time and rate limiting, which avoids a third-party widget on the page.

Dark-theme screenshots: `home-1280-dark.png`, `home-360-dark.png`, `services-1280-dark.png`, `contact-360-dark.png`,
`template-preview-1280-dark.png`, `mobile-quote-bar-360-dark.png`, `header-frosted-1280-dark.png`. axe found no
WCAG A/AA violations on any page in either theme at 360 and 1280px.

### Still worth doing

- **Fill one design with a real (or clearly fictional) business** for the thumbnails. Bracketed placeholders are
  honest, but a filled-in example sells the design better.
- **Real project screenshots.** The covers are bold now, but they're still placeholders.
