# Design plan: AI Vertix, after hours

A complete redesign. The fleet-livery look (blue van panel, slanted lettering, light page) is retired.

## Subject, audience, job

- **Subject:** AI Vertix (renamed from StudioVertix), a two-person web studio that gets businesses in the US and
  Australia online: trades, cafés, salons, clinics, shops and local brands. Clients start from a ready-made template
  or get something built for them. Prices are set in US dollars; visitors who pick Australia see them in A$.
- **Audience:** owner-operators. Not technical, usually on a phone, deciding on trust, clarity and price.
- **Job:** in five seconds, say what we do, who it's for and that it's affordable. Then get one short message.

## What we took from the reference, and what we didn't

The brief points at ashishtewari.in. Studied at 1440px and 390px:

| Taken (the craft)                                                                    | Not taken (the identity)                                                                     |
| ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| Very large, tightly tracked headings, with body text kept small and calm             | The illustrated portrait hero, the giant first name, the orange hero panel                   |
| Pill buttons, quiet pill tags with a count next to them                              | The warm off-white page. The brief asks for near-black, so the whole tone is ours            |
| Case cards: text column on the left, one big image on the right, a "01 / 07" counter | Monospace labels and code-style `<h1>` decorations: a developer tell our audience won't read |
| A services list of big words beside an image panel                                   | The patterned border strips (the giant footer wordmark came back later, at the client's ask) |
| Generous spacing, few elements per screen, a closing panel with a big headline       | Any of its copy, imagery or layout specifics                                                 |

**Our own idea: "after hours".** A shop with its lights on after dark is the moment a business is easy to find. The
page is the street at night (near-black), the work is the lit windows (big, bright screenshots), and orange is the
"open" sign: the availability badge, the buttons and the closing panel, which is the one fully lit surface on the
page. Everything else stays dark and quiet so those three things carry.

## Color

Dark only. The brief makes light mode optional; one carefully tuned theme beats two half-tuned ones.

| Token          | Hex       | Role                                         | Contrast                                           |
| -------------- | --------- | -------------------------------------------- | -------------------------------------------------- |
| `canvas`       | `#0A0A0B` | Page                                         |                                                    |
| `surface`      | `#141416` | Cards, media frames, form fields             |                                                    |
| `raised`       | `#1C1C1F` | Hover, menus, pressed tags                   |                                                    |
| `line`         | `#26262A` | Borders and dividers                         |                                                    |
| `line-strong`  | `#626269` | Borders of inputs and other controls         | 3.0:1 on surface, 3.3:1 on canvas (WCAG 1.4.11)    |
| `fg`           | `#EDEDED` | Text                                         | 16.9:1 on canvas, 15.7:1 on surface                |
| `muted`        | `#8F8F95` | Secondary text                               | 6.2:1 on canvas, 5.7:1 on surface, 5.3:1 on raised |
| `accent`       | `#FF6B2C` | The "open" sign: CTAs, active, closing panel | Canvas text on it 7.0:1. As text on canvas 7.0:1   |
| `accent-hover` | `#FF8552` | Hover on accent                              |                                                    |
| `on-accent`    | `#0A0A0B` | Text on orange                               |                                                    |
| `success`      | `#3DD68C` | The pulsing "available" dot, success states  | 10.6:1 on canvas                                   |
| `danger`       | `#FF7A7A` | Errors                                       | 7.8:1 on canvas                                    |

Change from the brief: muted grey moved from `#8A8A8F` to `#8F8F95` so it clears 4.5:1 on the raised surface too.
Orange stays at the suggested hue; near-black text on it passes AA at every size. The brief's border grey (`#26262A`) stays
for dividers, but form fields and other controls get a lighter `#626269` border so they reach the 3:1 that WCAG asks
of control boundaries.

## Type

One family: **Instrument Sans** (variable: weight 400–700, width 75–100).

- **Why:** a clean, contemporary grotesk with the reference's editorial feel, plus a **width axis**. At width 75 the
  name runs huge across the hero (and the footer) without wrapping. Geist or Satoshi would need a
  second, condensed face for that.
- **Display:** width 75, weight 600, tracking −0.045em, leading 0.9.
- **Headings:** width 88, weight 600, tracking −0.03em.
- **Body:** width 100, weight 400, 17px on phones and 18px on desktop, leading 1.6, max 68ch.
- **Numbers:** tabular figures for prices, counts and the carousel counter.
- No all-caps labels, no monospace. Small labels are sentence case in `muted`.

Scale (major third, 1.25, fluid with `clamp()`):

| Step    | Size                                    |
| ------- | --------------------------------------- |
| sm      | 0.875rem                                |
| base    | 1.0625rem → 1.125rem                    |
| lg      | 1.25rem                                 |
| xl      | clamp(1.4rem, 1.2rem + 0.6vw, 1.6rem)   |
| 2xl     | clamp(1.75rem, 1.4rem + 1.2vw, 2.25rem) |
| 3xl     | clamp(2.2rem, 1.6rem + 2.4vw, 3.5rem)   |
| 4xl     | clamp(2.75rem, 1.8rem + 4vw, 5.5rem)    |
| display | clamp(4rem, 1rem + 13vw, 14rem)         |

## Space, radius, layout

- 4px base. Section rhythm from 96px on phones to 160px on desktop (`clamp(6rem, 4rem + 6vw, 10rem)`).
- Content max 1280px, side margins `clamp(1.25rem, 4vw, 3rem)`. Text never wider than 68ch.
- Radius hierarchy: **pill** for buttons, tags and the badge; **10px** for inputs; **16px** for cards and media
  frames; **28px** for the closing panel.
- Mostly left-aligned. Only the closing CTA is centered.
- Numbers only where there's a sequence: the four process steps and the carousel counter.

## Motion tokens

| Token  | Value                            | Used for                                  |
| ------ | -------------------------------- | ----------------------------------------- |
| fast   | 150ms                            | Hover, press, focus                       |
| base   | 300ms                            | Menus, accordion, slide text              |
| slow   | 600ms                            | Hero entrance, slide image, image reveals |
| ease   | `cubic-bezier(0.22, 1, 0.36, 1)` | Everything that isn't a spring            |
| spring | stiffness 260, damping 30        | Filters, indicators, toggles              |

Only `transform` and `opacity` animate. Reduced motion turns the carousel into a list, stops the marquee and the
screenshot scrolling, and makes everything else an instant change.

Two deliberate exceptions:

- **The FAQ accordion animates height** (`base`, same ease). An opening answer has to push the questions below it
  down, and no transform does that without the content overlapping or the list jumping. It runs only on a click, and
  it's instant under reduced motion.
- **The card-to-case-study morph uses React's `<ViewTransition>`, not Motion's `layoutId`.** App Router with Cache
  Components keeps the previous page mounted but hidden, so a cross-route `layoutId` has nothing to animate from. The
  browser's view transition snapshots both pages instead; it's also only transform and opacity underneath.

## Home page

```
Desktop (1280)
┌ [◢ AI Vertix]  Work Templates Services Pricing About Contact  (● Available for projects) [Start a project] ┐
│                                                                                                            │
│ AI VERTIX  (display, width 75, runs the full width)                                                        │
│ Websites and web apps                                         ─────────────────────────────                │
│ for growing businesses.                                       Fast to load, even on slow signal            │
│ [View our work] [Get in touch]                                Made for phones first                        │
│ (avatar stack: only with real testimonials)                   Built to bring customers to your door        │
├ work strip: ◂ [shot] [shot] [shot] [shot] [shot] ▸  (slow marquee, pauses on hover)                        ┤
├ TEMPLATE CAROUSEL (pinned, see below)                                                                      ┤
│ What we build with: big statement, then tech tags in four groups (front end, back end, databases, tools)   │
│ What we do │ Who it's for │ What you get                                                                   │
│ Selected work (shown once there are client projects)       All projects                                    │
│ ┌ 01 / 04  Web app ───────────┬──────────── big image ─────────┐                                           │
│ │ Project, one-line result     │                                │  (cards stack as you scroll)             │
│ │ tags   stat   [View case study]                               │                                           │
├ Services: big words (left) │ image panel that follows the hovered service (right)                         ┤
│ Pricing: Starter (most popular) │ Business │ Custom web app, then the care plan as an add-on row          │
│ Process: 1 Discover → 2 Design → 3 Build → 4 Launch, with timing                                          │
│ About: overlapping founder photos, one-line story, Meet the team                                          │
│ FAQ: heading left │ accordion right                                                                       │
│                   ┌──────── ORANGE PANEL ────────┐                                                        │
│                   │  Let's get you open online.   │                                                        │
│                   │  [Start a project]  email     │                                                        │
│                   └───────────────────────────────┘                                                        │
│ footer: "Have a project in mind?" [Start a project]                                                       │
│         Studio │ Services │ Legal │ Contact: email [Copy], socials, availability                           │
│         AI VERTIX  (oversized, dim, rises once)                                                           │
└         © year · Serving clients in the US & Australia         [US|AU]  Sydney time: 2:48 AM   Back to top ↑  ┘

Mobile (360)
┌ [◢ AI Vertix]        [Menu] ┐   full-screen menu: big links, badge, Start a project
│ AI                             │
│ VERTIX  (two lines)            │
│ role line, CTAs stacked        │
│ value points as a list         │
│ marquee                        │
│ statement + tags (wrap)        │
│ 3 blocks stacked               │
│ template stack (snap scroll)   │
│ case cards: image on top       │
│ ...                            │
└ [ Start a project ]  sticky ───┘
```

## Template carousel

```
Intro (not pinned): heading, one line, "Skip templates" and "Browse all templates".

Desktop, 1024 px and up: one pinned stage, 94vw wide (max 1680 px), 100vh of scroll per slide.
┌──────────────────────────────────────────────────────────────────────────────────┐
│ 03 / 08 (odometer)    ┌ ● ● ●   🔒 studiovertix.com/templates/slug ─────────┐   ● │
│                       │                                                     │   ● │
│ Electrical            │  full-page screenshot scrolls top → bottom → top    │   ◉ │
│ Template name         │  (15 s a pass, pauses at each end, hover pauses,    │   ○ │
│ Two or three lines    │  wheel scrolls it, "Open live preview" pill)        │   ○ │
│ (tags)                │                                                     │   ○ │
│ From $300             │   ░ accent glow behind, accent-tinted shadow ░      │   ○ │
│ [Use this] [Preview]  │                                                     │   ○ │
│ [Desktop | Mobile]    └─────────────────────────────────────────────────────┘     │
└──────────────────────────────────────────────────────────────────────────────────┘
 info ≈ 30%              frame ≈ 68%                                           rail
Deck stack: the outgoing frame sinks back (scale 0.9, up 8%, tilt 6°, 40% opacity) and the one before it
fades out. The incoming frame rises from below (scale 0.94 → 1, tilt -8° → 0). Text lines leave upward
through their masks, then the new lines rise in, staggered. Glows cross-fade on opacity only.
Snap: lands on the next slide in the scroll direction once a fifth of the way there, so it never rests halfway.
Keys: ↑ ↓ PageUp PageDown while the stage is on screen. Rail dots are buttons. Released after the last slide.
Desktop | Mobile morphs the browser frame into a phone frame (Motion layout animation).

Under 1024 px: no pinning. A scroll-snap stack of cards 85svh tall, phone frame by default,
fixed counter pill, text reveal and glow; no tilt and no pill.
┌──────────────────────┐
│ ┌──────┐   03 / 08   │
│ │phone │             │
│ │frame │             │
│ └──────┘             │
│ Plumbing, name       │
│ From $300            │
│ [Use this] [Preview] │
└──────────────────────┘
Reduced motion: a plain list of template cards.
```

## Live preview, About, legal pages

- **Preview page** (`/preview/<slug>`): the demo gets the whole screen. The only chrome is one floating pill bar,
  dark like the site, so the lit demo stays the bright thing (principle 1). Device sizes sit in a segmented control
  whose highlight slides between them; the frame settles with a short scale and fade when the size changes. The bar
  can be hidden; a small round button brings it back. No site header or footer.
- **About**: two small founder cards (4:5 photos, cropped mid-chest up with the face in the upper third, given one
  shared warm, slightly flattened grade so two very different phone photos sit together). They sit beside the story
  rather than above it, so the page reads as a studio with people in it, not a team page. Hover is a 1.03 zoom and
  the border warming toward the accent; nothing moves on its own. Founder names appear only here; everywhere else
  the copy says "we".
- **Privacy and Terms**: one reading column at the body measure, "The short version" in a bordered box first, a
  sticky table of contents on large screens and a collapsed "On this page" on phones. Headings show a "#" link on
  hover or focus. The draft note uses the orange "sign" sparingly: a dot and a tinted border, not a filled panel.
- **Footer**: the wordmark is the one big moment, drawn in a colour just above the background (13% of the text
  colour) so it reads as texture, not a second headline. Its letters rise once, staggered, the first time it scrolls
  into view, and not at all with reduced motion or if it's already on screen at load.

## Principles

1. **Lights on, street dark.** Screenshots and the orange "open" sign are the only bright things. If something else
   is bright, it's wrong.
2. **Say the price.** Prices appear on the home page, on every template and on the pricing page, in plain dollars.
3. **One short message.** Every CTA leads to a short form: name, email, message. Everything else is optional.

## Review against generic defaults (what changed)

| First instinct                                       | Why it's a default                      | Revised to                                                                  |
| ---------------------------------------------------- | --------------------------------------- | --------------------------------------------------------------------------- |
| Near-black with an acid accent and a mono label font | The commonest "dark dev portfolio" look | Warm orange, used as a sign rather than a highlight. No mono anywhere       |
| A gradient glow behind the hero                      | Decoration with no meaning              | No gradients. The hero is type on black                                     |
| Three identical feature cards with icons             | SaaS card kit                           | "What we do / who it's for / what you get" as three text columns with rules |
| Four equal pricing cards                             | Every pricing page                      | Three package cards, with the care plan as a separate add-on row            |
| Eyebrow labels over every heading                    | Template chrome                         | Headings in sentence case, no eyebrows                                      |
| Fade-up on every section                             | Scattered motion                        | One hero entrance, the carousel, the marquee and image reveals on cases     |

## Self-critique

Screen-by-screen captures of the home page at 1440 and 390 were laid side by side with the reference's
(`docs/screenshots/home-desktop-all-screens.png`, `home-mobile-all-screens.png`).

**Where it holds up.** The template carousel is the strongest stretch: a real site scrolling inside a frame, one at a
time, is the "lit window" idea doing its job, and it has no equivalent in the reference. The case cards, the pricing
row with the add-on beneath it and the orange closing panel all read clearly at both sizes.

**Where it falls short of the reference.** The reference keeps something to look at in every screen: photographs,
devices, people. Here, the work, about and services sections show placeholder screenshots and an empty portrait
frame, so the middle of the page is flatter than it will be. That gap closes with real screenshots and a real photo,
not with more design (see the placeholder checklist in the README).

**Weakest section, fixed: the hero.** The plan called for a wordmark across the full width; the build had it at
about 55%, with the right half of the first screen empty and the three promises in a boxed strip underneath (the
card-kit look the plan rejected). The work marquee, the first lit window, only showed in the last 20 px of a 900 px
screen. Changes:

- The wordmark is sized in container-query units (`25.8cqw`) so it spans exactly the content width from 768 px up,
  and never wraps or overflows. Phones keep the two-line version.
- The role line moved out of the `h1` into the left column, with the buttons under it. The three promises sit level
  with it on the right, as a plain list between hairlines.
- Vertical padding came down, so the marquee now enters the first screen (starting about 745 px down at 1440 × 900,
  where it used to start at 880).

**One thing removed: the orange icons beside the three promises.** Principle 1 says only the screenshots and the
orange "open" sign are bright. Three orange icons in the hero broke that, and as decoration they told the reader
nothing the sentences didn't. Orange in the first screen is now only on things you can press.

**Other fixes from the review pass:**

- After any admin save, case-study and template pages failed with a server error on their next request. The header,
  mobile button and scroll reset read the page path outside Suspense, which a page regenerated on demand can't do.
  Those reads now sit in their own Suspense boundaries, with the header falling back to "no active link".
- The first visitor after a save saw the page skeleton, then the content, which pushed the closing panel down
  (layout shift 0.2). Skeletons are now at least a screen tall, so nothing below them is in view when the content
  arrives (shift 0).
- On `/pricing` the package names were `h3` under an `h1`. They follow the section's level now.
- The Starter package's seeded summary said "Most popular", which would contradict the badge as soon as another
  package was highlighted. It now says who the package is for.
- FAQ answers keep their paragraphs.

**Round 3 (live preview, About, legal, footer): weakest detail, fixed.** On phones, the floating "Start a project"
bar sat directly under each template slide's own "Use this template" button: two orange pills, one above the other,
doing nearly the same job. The bar now hides while the template carousel fills the middle of the screen (any section
marked `data-hides-mobile-cta`) and comes back after it.

Other fixes from that pass: footer column headings and the legal table-of-contents numbers were drawn in the divider
colour and failed contrast (now the muted text colour); the preview page had no `h1` (it has a visually hidden one
naming the template); the floating phone bar is now an `aside` landmark; and three template demos were wider than
a 390 px phone (grid columns stretched by long content, a suburb list with no spaces to break at, a tab row that
couldn't wrap). axe reports no violations on `/about`, `/privacy`, `/terms`, `/templates`, `/contact` and the
preview pages at 1440 and 412 px.
