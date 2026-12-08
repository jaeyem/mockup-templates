# Design plan: Kennely Ray Bucang, websites for businesses

## Subject, audience, job

- **Subject:** a developer who takes a business from "no website" to "open online".
- **Audience:** owners of cafés, shops, clinics and trades. Not technical, often on a phone, deciding on trust.
- **Job:** turn a visit into a quote request.

## The idea: the roll-up shutter

Every shop on a main street has a roll-up shutter. Shutter down means closed. Shutter up means open for business.
A business without a website is closed to everyone searching online. The hero shows exactly that: a browser
window with its shutter down and a taped note ("Sorry, we're not online yet"). On load, the shutter rolls up and the
business's site is behind it, with a status that flips from "Not online" to "Live".

## Color

| Name             | Hex       | Role                                                                   |
| ---------------- | --------- | ---------------------------------------------------------------------- |
| Night ink        | `#14213D` | Text, dark bands, the browser frame                                    |
| Daylight         | `#F5F7FA` | Page background (cool, not cream)                                      |
| Open-sign yellow | `#FFC425` | Actions only: "Get a free quote" and the open state. Never decoration. |
| Galvanized       | `#AEB7C2` | The shutter, rules, borders                                            |
| Slate            | `#4A5568` | Secondary text (7.1:1 on Daylight)                                     |
| Awning green     | `#17795E` | "Live", success states (5.4:1 with white)                              |

Ink on yellow is 11.8:1, so every yellow button is readable.

## Type

One family, **Archivo** (variable: weight 100–900, width 62–125), used for both headlines and body, split by its width axis.

- **Display:** width 72, weight 800, line-height 0.95, sentence case. Reads like the lettering on a shopfront sign,
  big enough to read at arm's length on a phone.
- **Body:** width 100, weight 400, 1.125rem / 1.6. Line length is capped at 68ch.
- **UI** (buttons, labels, tags): width 100, weight 600.
- **Scale:** major third (1.25): 0.875, 1, 1.125, 1.406, 1.758, 2.197, 2.747, 3.433rem, with the hero headline
  set by `clamp()` up to 6rem.

No monospace, no all-caps labels.

## Layout

Everything is left-aligned on a 12-column grid, 1200px max. Corner radius tells you what something is: 6px on
controls, 14px on device and browser frames (they are screens), 0 on bands.

```
┌──────────────────────────────────────────────────────────────────┐
│ Kennely Ray Bucang         Work  Services  About  [Get a free quote]│
├──────────────────────────────┬───────────────────────────────────┤
│ Your business,               │ ┌─ rosasbakery.com ──── ● Live ─┐ │
│ open online.                 │ │▓▓▓▓▓▓▓▓▓▓ shutter ▓▓▓▓▓▓▓▓▓▓▓▓│ │
│ (condensed, very large)      │ │▓▓▓▓ "not online yet" note ▓▓▓│ │
│ Plain sentence about who     │ │ ...rolls up to reveal the     │ │
│ it's for.                    │ │ bakery's menu + order button  │ │
│ [Get a free quote] See my work│ └──────────────────────────────┘ │
├──────────────────────────────┴───────────────────────────────────┤
│ What customers find today → what they find after (scroll-linked) │
│  [phone: "no website, hours unknown"]  ⇢  [phone: menu, order]   │
├──────────────────────────────────────────────────────────────────┤
│ Recent work                                                      │
│ ┌───────────── large project ─────────┐ ┌──── project ────────┐  │
│ │                                     │ ├──── project ────────┤  │
│ └─────────────────────────────────────┘ └─────────────────────┘  │
├──────────────────────────────────────────────────────────────────┤
│ What I build (a price board, like a menu over a counter)         │
│ Business website ............................ from $X   2–3 wks │
│ Online booking .............................. from $X   3–4 wks │
├──────────────────────────────────────────────────────────────────┤
│ How it works   1 ─────── 2 ─────── 3 ─────── 4  (a real sequence) │
├──────────────────────────────────────────────────────────────────┤
│ What clients say (hidden until real testimonials exist)          │
├──────────────────────────────────────────────────────────────────┤
│ █ Night-ink band: "Let's get your business online." [Get a quote]│
└──────────────────────────────────────────────────────────────────┘
```

## Principles

1. **Open the shutter once.** The roll-up is the page's one orchestrated motion. Nothing else moves unless the
   visitor does something, or scroll is explaining the before and after.
2. **Show the shop, not the code.** Lead with screenshots and what changed for the business. Technical words only
   appear in a case study's "Built with" list.
3. **Signage clarity.** Yellow means "this is the thing to press". One primary action per screen, written as exactly
   what happens.

## Review against generic defaults (what changed)

| First instinct                                                              | Why it's a default           | Revised to                                                         |
| --------------------------------------------------------------------------- | ---------------------------- | ------------------------------------------------------------------ |
| Big headline + gradient wash + "50+ projects" stat row                      | The stock hero               | The shutter browser: the subject's own before/after, no stats      |
| Services as three identical rounded cards with check lists and soft shadows | SaaS card kit                | A price board with dotted leaders, read like a menu over a counter |
| "SERVICES", "OUR PROCESS" eyebrows over every heading                       | Template chrome              | Removed. Headings say what the section is, in sentence case        |
| Numbered markers on services and features                                   | Numbering without a sequence | Numbers only on "How it works", which really is a sequence         |
| "→" after every button label                                                | Template chrome              | Labels say what happens; no arrows                                 |
| Monospace tech tags                                                         | Template chrome              | Tags set in Archivo at width 100, weight 600                       |
| Fade-up on every section as it scrolls in                                   | Scattered motion             | One load sequence, plus a single scroll-linked before/after        |
| Yellow used for highlights and underlines                                   | Accent creep                 | Yellow is reserved for actions and the open state                  |

## Self-critique (after the build)

Screenshots are in [docs/screenshots](docs/screenshots). The hero sequence is `hero-150ms.png` through
`hero-2400ms.png`; every page at 360, 768, 1280 and 1920 is in `home-all-widths.png` and the other files.

### Removed accessory

**The staggered reveal of the bakery site inside the hero.** The first build rolled the shutter up and then faded in
the bakery's headline, button and menu one after another. In frame-by-frame captures the shutter cleared an
_empty_ shop for about half a second, which is the opposite of the story ("the site was there, it just wasn't
open"). It was also a second orchestrated moment competing with the first. Now the bakery site sits fully built
behind the shutter, and the only motion is the roll-up and the status chip flipping to "Live".

### What I changed after reviewing screenshots and tests

| Found                                                                                                                        | Fix                                                                                                  |
| ---------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| The before/after crossfade showed both phones half-transparent at mid-scroll: muddy, and it read as a glitch                 | A handoff: "before" finishes leaving before "after" starts arriving, with a short empty beat between |
| On a 360px phone the sticky before/after panel was taller than the screen, so the "after" phone was cut off                  | The phone's screen is sized from the viewport height on small screens, with smaller type inside      |
| Keyboard focus on project cards outlined only the small "View project" link                                                  | The whole card gets a focus ring when anything inside it has keyboard focus                          |
| Clicking a project card showed a blank frame before the case study, because the page read its URL outside a loading boundary | Case-study content moved inside `Suspense` with a skeleton; card links prefetch the page             |
| The contact form moved focus to the "What do you need" checkboxes first, not the first empty field from the top              | Errors now focus the first invalid field in reading order                                            |
| The "Live" chip stretched to the width of "Not online"                                                                       | Each chip keeps its own width and aligns right                                                       |
| Services page skipped a heading level (accessibility 98)                                                                     | The price board takes a heading level from its page                                                  |
| Best practices 96: Vercel Analytics scripts returned 404 outside Vercel                                                      | They load only when deployed on Vercel                                                               |
| Admin pages failed the build under Cache Components (session reads during prerender)                                         | Admin pages render per request and read the session inside `Suspense`                                |

### Lighthouse (mobile, production build, local)

| Page            | Performance | Accessibility | Best practices | SEO |
| --------------- | ----------- | ------------- | -------------- | --- |
| `/`             | 100         | 100           | 100            | 100 |
| `/work`         | 99          | 100           | 100            | 100 |
| `/work/aglugan` | 100         | 100           | 100            | 100 |
| `/services`     | 100         | 100           | 100            | 100 |
| `/about`        | 100         | 100           | 100            | 100 |
| `/contact`      | 100         | 100           | 100            | 100 |

Measured against `next start` on this machine with the embedded database. Expect slightly lower performance on
Vercel with real screenshots in place of the placeholders, and recheck after replacing them.

### Still worth doing

- **Real screenshots.** The placeholder covers are flat diagrams; the featured grid only works when the screenshots
  show real, recognizable businesses.
- **A real portrait on About.** The page currently relies on text alone.
- **Watch the scroll-linked before/after on low-end Android.** It's transform and opacity only and smooth on desktop
  Chromium, but it hasn't been profiled on a slow phone.
