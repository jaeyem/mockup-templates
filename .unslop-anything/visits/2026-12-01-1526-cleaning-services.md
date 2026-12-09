Dr. Unslopovich's diagnosis
Verdict: Both pages promise a "free quote" nobody confirmed, skip the "not yet live" banner every later template carries, and put the services in the same tinted-icon cards as everyone else.
Stack: Plain HTML + Tailwind Play CDN, single-page sites rendered from a JS config object. Web, mobile-first.
Reviewed: templates/cleaning-services.html and templates/cleaning-services-2.html, whole page each. Top tasks: call the business, request a quote. Screenshots from headless Edge at 1280 wide (placeholder content); 375-wide shots were clamped wider than the viewport, so mobile was judged from code.

Score cleaning-services.html:   14/24 Admitted  Task path 3 · Truth 2 · Native fit ~3 · States ~2 · Access ~3 · Specificity 1
Score cleaning-services-2.html: 14/24 Admitted  Task path 3 · Truth 2 · Native fit ~3 · States ~2 · Access ~2 · Specificity 2
Performance: Not profiled. Static leads: the whole page is built by JavaScript after the Tailwind Play CDN script runs, so nothing shows until both load, and nothing shows if JS fails. Images do have width/height. Fonts use display=swap.

Critical
- (none)

Noticeable
- both: "Get a Free Quote" / "Request My Free Quote" / "Free quote" are hard-coded. Later templates only say "free" when the business confirms it. -> add `freeQuotes: "UNKNOWN"` to SITE and switch labels to "Request a Quote" unless it's "YES".
- both: no "Preview website made for [NAME] – not yet live" banner and no `<meta name="robots" content="noindex, nofollow">`. A shared preview can be mistaken for the real site, or indexed if shared outside Vercel. -> add both, same as the HVAC-and-later templates.
- cleaning-services.html:216 and cleaning-services-2.html:228: service cards change border, shadow or background on hover but do nothing when clicked. -> make each card a link to #quote that pre-selects the service, or drop the hover effect.
- cleaning-services-2.html:223, 247, 315, 327: copy states things nobody confirmed: "homes and businesses", "neighbours", "Leave a message and we'll call you back", "done properly". -> neutral wording, or tie it to config fields (as `commercial` does in later templates).
- cleaning-services-2.html:328 and 326: `text-white/80` body text and `text-white/70` small caps label on the #2563EB quote section fall under 4.5:1. -> plain white for body text, white/90 at minimum for the label.
- both: the form's preview message ("This is a website preview, so the form isn't connected yet…") differs from the standard "Demo form – not connected yet", and with `formEndpoint` set the page navigates away to the form service with no inline success or error. -> use the standard message; when an endpoint is set, submit with fetch and show sent or failed in the status line.

Minor
- both, line 161 / 169: tracked-caps eyebrow above every section (the new-default tell). -> sentence case, no letter spacing, or remove and let the heading carry it.
- cleaning-services.html:217, 268 and cleaning-services-2.html:230: icon in a tinted circle or square on every card and list row. -> icon inline in text color, or drop it on the trust list.
- both, line 138 / 145: star ratings use aria-label on a plain span, which screen readers ignore, so per-review stars aren't announced. -> add role="img".
- cleaning-services-2.html:260: swipeable reviews row on mobile has no tabindex and a hidden scrollbar, so keyboard users can't scroll it. -> tabindex="0" and an aria-label on the scroller.
- both, line 42 / 46: smooth scrolling has no prefers-reduced-motion fallback. -> add the media query.
- cleaning-services-2.html:224, 271: `transition-all` used to animate a gap. -> transition-colors, or no animation.
- both: service select / radios default to service 1, so a visitor who skips it sends the wrong service. -> add a "Choose a service" empty option, or don't pre-check.
- cleaning-services-2.html:201: `shadow-brand/20` doesn't render (opacity on a CSS-variable color). -> remove it, or use an inline color-mix shadow.
- 3 more (unused [x-cloak] rule; no nav on mobile under md, acceptable for a one-page site; placeholder label clipped when the 2:1 hero placeholder is cropped to 4:3 on phones).

Ask first
- both: the `sparkle` icon is the default for service 3 and is the logo mark in cleaning-services-2's header. For cleaning it means "clean", but it now reads as "AI feature". -> swap for a spray bottle or bucket icon. This changes the visual identity of design 2's logo mark.
- cleaning-services.html overall: white cards, gray borders, alternating slate-50 bands and one teal accent; with the logo covered it could be any service business. -> give it something cleaning-specific (before/after, checklist of what's included per visit, booking-frequency choice), as the later trade templates have. This changes the layout.

Worth keeping
- Real links and buttons throughout, `tel:` links, visible focus rings, labels wrapping every input, correct input types and autocomplete.
- Empty config fields hide their sections (no reviews = no reviews section).
- The Google rating is clearly labeled as Google's; reviews are flagged as "paste real".
- cleaning-services-2's serif type, numbered services and dark reviews band give it more character than design 1.
- Sticky header keeps the call button within reach at all times.

Not checked
- Performance not profiled.
- 375 and 768 widths: headless Edge clamped the 375 window, so mobile layout is reviewed from code only.
- 1920 width, 200% zoom, keyboard tab-through, screen reader pass: not run.
- With real business content and real photos: only placeholders were rendered.
