Dr. Unslopovich's treatment
Verdict: The free promise is now earned, the preview says it's a preview, and the services finally say what a visit includes.
Stack: Plain HTML + Tailwind Play CDN, single-page sites rendered from a JS config object. Web, mobile-first.
Case: heavy (Truth 2). Direction agreed with the user: tidy, warm, straightforward; bright spot = call button + quote form; signature = "What's included" checklist (design 1), serif numbering kept (design 2). User approved: treat both files, swap sparkle for spray bottle, add the checklist.

Score cleaning-services.html:   14 -> 20/24 Outpatient  Task path 3->4 · Truth 2->4 · Native fit ~3->~3 · States ~2->~2 · Access ~3->~4 · Specificity 1->3
Score cleaning-services-2.html: 14 -> 19/24 Outpatient  Task path 3->4 · Truth 2->4 · Native fit ~3->~3 · States ~2->~2 · Access ~2->~3 · Specificity 2->3
Performance: Not profiled. Unchanged lead: the page is built by JS after the Tailwind Play CDN loads.

Changed, both files
- Added <meta name="robots" content="noindex, nofollow"> and the "Preview website made for … – not yet live" banner.
- New config fields freeQuotes and commercial (YES/NO/UNKNOWN). "Free" appears only when freeQuotes is YES; "homes and businesses" only when commercial is YES. has() now treats "UNKNOWN" as empty.
- New optional services[].includes checklist (hidden when empty); same field in both files so configs stay interchangeable.
- New "spray" icon is the default for service 3; "sparkle" kept only so older copies still render.
- Service cards: removed hover effects on non-clickable cards; added a real "Get a quote" link per service that jumps to the form and pre-selects that service.
- Form: no pre-selected service ("Choose a service" / no radio checked); submit text follows freeQuotes; preview message is now the standard "Demo form – not connected yet" with aria-live.
- Stars: role="img" so ratings are announced.
- Smooth scroll respects prefers-reduced-motion. transition-all replaced with transition-colors.
- Removed copy claims: "Why [city] chooses/calls …" -> "Why choose [name]".

Changed, cleaning-services.html
- Removed tracked-caps eyebrows on every section; headings carry the sections.
- Services: boxed cards with tinted icon tiles -> open columns with a brand top rule, inline icon, and the "What's included" checklist.
- Why-us: tinted shield circles -> inline check icons. Reviews: dropped the initial-letter avatar tiles and borders.
- Secondary gray text raised from slate-500 to slate-600 where it sat on tints.

Changed, cleaning-services-2.html
- Header logo mark: sparkle -> spray bottle.
- Eyebrows kept as the design's rule + label, but sentence case without letter spacing.
- Copy: "Cleaning, done properly." -> "What we clean"; "Kind words from neighbours." -> "What customers say"; "Proudly serving … & surrounding areas" -> "Serving [city] & nearby"; removed "Leave a message and we'll call you back"; "Let's get your place sparkling." -> "Tell us about your space."
- Contrast: quote-section body text and labels now full white on the brand blue; reviews label white/80 on the dark band.
- Service icons drawn inline in brand color instead of tinted circles.
- Reviews scroller: tabindex="0", role="region", aria-label, visible focus ring.
- Removed non-rendering shadow-brand/20; hero placeholder label sized for the 4:3 phone crop.

Self-check
1. Cover the logo: design 1's services now read as a cleaning checklist; design 2 keeps its serif/numbered voice. Still a local-service layout, but no longer interchangeable with any service.
2. Neighbor test: a competitor's generated page would not have a per-service "What's included" list; that is the changed decision.
3. Containers: down. Design 1 lost 3 service boxes, 3 icon tiles, 3 shield tiles, 3 avatar tiles, review card borders. Design 2 lost 3 icon circles.
4. Colors: brand color = actions and checks; amber = stars; dark band = reviews. No decorative tints added.
5. Dots: none added. The "•" in design 2's hero is aria-hidden punctuation.
6. Task: Call Now still in the header and hero; quote reachable from header, hero and every service.
7. Detector: 0 findings on both files after the change.
8. Fresh look: no fresh-context reviewer was run.
9. Not checked: below.

Not checked
- Performance not profiled.
- Screenshots at 1280 only (headless Edge). 375/768/1920 widths, 200% zoom, keyboard tab-through and a screen reader pass were not run; mobile reviewed from code.
- Behavior with formEndpoint set (unchanged; it still posts and leaves the page).
- With real business content and photos.
