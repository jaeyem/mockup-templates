"use client";

import { Plus } from "lucide-react";
import { AnimatePresence, LayoutGroup, m, useReducedMotion } from "motion/react";
import { useId, useState } from "react";
import { duration, easeOut, fadeOnly } from "@/lib/motion";
import { cn } from "@/lib/utils";

const answerMotion = {
  hidden: { opacity: 0, y: -6, clipPath: "inset(0 0 100% 0)" },
  shown: { opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)", transition: { duration: duration.slow, ease: easeOut } },
  gone: { opacity: 0, clipPath: "inset(0 0 100% 0)", transition: { duration: duration.fast } },
};

/**
 * Questions that open one at a time. The answer unrolls from the top as it fades in, and the questions
 * below glide down to make room (a layout move, so it's transform only); closing reverses it. With
 * reduced motion the answer only fades.
 */
export function FaqList({ faqs }: { faqs: { id: number; question: string; answer: string }[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const reduce = useReducedMotion();
  const base = useId();
  const variants = reduce
    ? { ...fadeOnly, gone: { opacity: 0, transition: { duration: duration.fast } } }
    : answerMotion;

  return (
    <LayoutGroup>
      <ul className="border-t border-line">
        {faqs.map((f) => {
          const isOpen = open === f.id;
          const q = `${base}-q-${f.id}`;
          const a = `${base}-a-${f.id}`;
          return (
            <m.li key={f.id} layout="position" className="relative border-b border-line">
              <h3>
                <button
                  id={q}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={a}
                  onClick={() => setOpen(isOpen ? null : f.id)}
                  className="group flex w-full items-center justify-between gap-6 py-6 text-left text-lg font-medium transition-colors duration-150 hover:text-accent md:text-xl"
                >
                  {f.question}
                  <span
                    className={cn(
                      "grid size-9 shrink-0 place-items-center rounded-full border transition-[rotate,background-color,border-color,color] duration-300 ease-[var(--ease-out)]",
                      isOpen
                        ? "rotate-45 border-accent bg-accent text-on-accent"
                        : "border-line-strong group-hover:border-accent",
                    )}
                  >
                    <Plus aria-hidden strokeWidth={2} className="size-4" />
                  </span>
                </button>
              </h3>
              <AnimatePresence initial={false} mode="popLayout">
                {isOpen && (
                  <m.div
                    key="answer"
                    id={a}
                    role="region"
                    aria-labelledby={q}
                    variants={variants}
                    initial="hidden"
                    animate="shown"
                    exit="gone"
                  >
                    <div className="measure pb-6 text-muted">
                      {f.answer.split(/\n\s*\n/).map((p, i) => (
                        <p key={i} className={i > 0 ? "mt-4" : undefined}>
                          {p}
                        </p>
                      ))}
                    </div>
                  </m.div>
                )}
              </AnimatePresence>
            </m.li>
          );
        })}
      </ul>
    </LayoutGroup>
  );
}
