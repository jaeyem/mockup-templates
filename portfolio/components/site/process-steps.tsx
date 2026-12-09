/** The working process. A real sequence, so it is numbered. */
export const processSteps = [
  {
    title: "A free call",
    text: "We talk for about 20 minutes about your business, your customers and what you want the site to do.",
  },
  {
    title: "A clear quote",
    text: "You get a fixed price, a timeline and a list of exactly what's included, in writing, before any work starts.",
  },
  {
    title: "Design and build",
    text: "From one of our designs or from scratch. We share progress as we go, and nothing goes live until you're happy with it.",
  },
  {
    title: "Launch and handover",
    text: "We put the site live, connect your domain and show you how to update it yourself.",
  },
];

export function ProcessSteps() {
  return (
    <ol className="grid gap-8 md:grid-cols-4 md:gap-6">
      {processSteps.map((step, i) => (
        <li key={step.title} className="relative">
          <div className="flex items-center gap-3">
            <span
              className="type-display grid size-12 shrink-0 place-items-center rounded-full bg-ink text-2xl text-paper"
              aria-hidden
            >
              {i + 1}
            </span>
            {i < processSteps.length - 1 && <span aria-hidden className="hidden h-0.5 flex-1 bg-steel md:block" />}
          </div>
          <h3 className="type-heading mt-4 text-2xl">
            <span className="sr-only">Step {i + 1}: </span>
            {step.title}
          </h3>
          <p className="mt-2 text-base text-slate">{step.text}</p>
        </li>
      ))}
    </ol>
  );
}
