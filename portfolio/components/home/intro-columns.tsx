const blocks = [
  {
    title: "What we do",
    text: "We design and build websites and web apps: a simple site that puts you on Google, a ready-made template filled in with your details, or a tool built around how you work.",
  },
  {
    title: "Who it's for",
    text: "Cafés, salons, clinics, shops, trades and local brands. Mostly businesses getting online for the first time, and owners who'd rather run their business than learn web design.",
  },
  {
    title: "What you get",
    text: "A site that loads fast, looks right on every phone and makes it easy to call, book or buy. Fixed price in writing, and you own everything.",
  },
];

export function IntroColumns() {
  return (
    <section aria-label="What we do, who it's for and what you get" className="container-page pb-[var(--section)]">
      <div className="grid gap-10 border-t border-line pt-10 md:grid-cols-3 md:gap-0">
        {blocks.map((b, i) => (
          <div key={b.title} className={i > 0 ? "md:border-l md:border-line md:pl-8" : "md:pr-8"}>
            <h3 className="text-xl font-medium">{b.title}</h3>
            <p className="mt-3 text-muted">{b.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
