const steps = [
  {
    name: "Discover",
    timing: "Day 1 to 2",
    text: "A 20-minute call about your business, your customers and what the site needs to do. You get a fixed price and a date in writing.",
  },
  {
    name: "Design",
    timing: "Days 3 to 6",
    text: "We design your home page first, or fill in the template you picked, and you tell us what to change.",
  },
  {
    name: "Build",
    timing: "Week 2",
    text: "We build every page, test it on real phones and connect your contact form, booking or shop. You see progress as we go.",
  },
  {
    name: "Launch",
    timing: "End of week 2",
    text: "We connect your domain, put the site live and show you how to update it. Then we check in a month later.",
  },
];

/** The four steps. A real sequence, so these are the numbers on the page. */
export function Process() {
  return (
    <section aria-labelledby="process-heading" className="container-page section">
      <div className="mb-10 md:mb-14">
        <h2 id="process-heading" className="type-heading text-4xl">
          Two weeks, first call to launch
        </h2>
        <p className="measure mt-4 text-muted">
          A typical Starter site. Business sites take two to four weeks, and web apps are planned together first.
        </p>
      </div>
      <ol className="grid gap-px overflow-hidden rounded-card border border-line bg-line md:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => (
          <li key={s.name} className="flex flex-col bg-canvas p-6 md:p-8">
            <div className="flex items-baseline justify-between gap-4">
              <span className="nums text-sm text-muted" aria-hidden>
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="text-sm text-muted">{s.timing}</span>
            </div>
            <h3 className="type-heading mt-16 text-3xl md:mt-24">
              <span className="sr-only">Step {i + 1}: </span>
              {s.name}
            </h3>
            <p className="mt-3 text-base text-muted">{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
