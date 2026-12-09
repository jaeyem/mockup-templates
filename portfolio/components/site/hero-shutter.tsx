"use client";

import { motion, useReducedMotion, type Transition } from "motion/react";

const ROLL_DELAY = 0.45;
const ROLL_DURATION = 1.25;
const LIVE_AT = ROLL_DELAY + ROLL_DURATION + 0.1;

const services = [
  { name: "Leak repair", note: "Same day" },
  { name: "Drain cleaning", note: "Same day" },
  { name: "Water heaters", note: "Next day" },
];

/**
 * The hero's one orchestrated moment: a plumber's website sits behind a roll-up garage
 * door. On load the door unlatches and rolls up, and the status flips from
 * "Not online" to "Live". Transform and opacity only.
 */
export function HeroShutter() {
  const reduce = useReducedMotion();
  const t = (delay: number, extra: Transition = {}): Transition => (reduce ? { duration: 0 } : { delay, ...extra });

  return (
    <div
      role="img"
      aria-label="Illustration: a plumber's website behind a closed garage door. The door rolls up and the site goes live."
      className="relative"
    >
      <noscript>
        <style>{`.shutter,.chip-off{display:none}.chip-on{opacity:1!important;transform:none!important}`}</style>
      </noscript>

      <div aria-hidden className="overflow-hidden rounded-screen border border-ink bg-ink">
        {/* Browser bar */}
        <div className="flex items-center gap-3 px-3 py-2.5 sm:px-4">
          <div className="flex gap-1.5" aria-hidden>
            <span className="size-2.5 rounded-full bg-ink-soft" />
            <span className="size-2.5 rounded-full bg-ink-soft" />
            <span className="size-2.5 rounded-full bg-ink-soft" />
          </div>
          <div className="min-w-0 flex-1 truncate rounded-full bg-ink-soft px-3 py-1 text-sm text-steel-light">
            reyesplumbing.com
          </div>
          <div className="grid text-sm font-semibold">
            <motion.span
              className="chip-off col-start-1 row-start-1 flex items-center gap-1.5 justify-self-end rounded-full bg-ink-soft px-2.5 py-1 text-steel-light"
              initial={{ opacity: 1 }}
              animate={{ opacity: 0 }}
              transition={t(LIVE_AT, { duration: 0.2 })}
            >
              <span className="size-2 rounded-full bg-steel" />
              Not online
            </motion.span>
            <motion.span
              className="chip-on col-start-1 row-start-1 flex items-center gap-1.5 justify-self-end rounded-full bg-awning px-2.5 py-1 text-paper"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={t(LIVE_AT, { type: "spring", stiffness: 500, damping: 22 })}
            >
              <span className="size-2 rounded-full bg-paper" />
              Live
            </motion.span>
          </div>
        </div>

        {/* Viewport */}
        <div className="relative aspect-[4/3.7] overflow-hidden bg-white sm:aspect-[16/11]">
          {/* The plumber's own site. Its red and navy are the client's brand, not the studio's. */}
          <div className="absolute inset-0 flex flex-col text-[#12263f]">
            <div className="flex items-center justify-between border-b border-[#e3e8ef] px-4 py-2.5 sm:px-6 sm:py-3">
              <span className="flex items-center gap-2 text-base font-bold sm:text-lg">
                <span className="grid size-6 place-items-center rounded-full bg-[#12263f] sm:size-7">
                  <Drop className="h-3 fill-white sm:h-3.5" />
                </span>
                Reyes Plumbing
              </span>
              <span className="rounded-full bg-[#c8102e] px-2.5 py-1 text-xs font-bold text-white sm:px-3 sm:text-sm">
                (555) 014-2290
              </span>
            </div>

            <div className="grid flex-1 grid-cols-5 items-center gap-4 bg-[#f3f6fa] px-4 sm:px-6">
              <div className="col-span-3">
                <p className="text-[1.35rem] leading-[1.08] font-extrabold tracking-tight sm:text-[2.1rem]">
                  Burst pipe? We&apos;re on our way.
                </p>
                <p className="mt-2 text-xs text-[#3d5170] sm:text-sm">Licensed plumbers, open 24 hours.</p>
                <div className="mt-3 flex flex-wrap items-center gap-2 sm:mt-4">
                  <span className="rounded-md bg-[#c8102e] px-3 py-1.5 text-xs font-bold text-white sm:text-sm">
                    Call now
                  </span>
                  <span className="rounded-md border-2 border-[#12263f] px-3 py-1 text-xs font-bold sm:text-sm">
                    Get a quote
                  </span>
                </div>
              </div>
              <div className="col-span-2">
                <Wrench />
              </div>
            </div>

            <ul className="grid grid-cols-1 gap-1 px-4 py-3 text-xs sm:grid-cols-3 sm:gap-4 sm:px-6 sm:text-sm">
              {services.map((m, i) => (
                <li key={m.name} className={`flex justify-between gap-2 ${i > 0 ? "max-sm:hidden" : ""}`}>
                  <span className="font-semibold">{m.name}</span>
                  <span className="text-[#3d5170]">{m.note}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* The shutter */}
          <motion.div
            className="shutter absolute inset-0 z-10 will-change-transform"
            initial={{ y: "0%" }}
            animate={{ y: ["0%", "-3%", "-101%"] }}
            transition={
              reduce
                ? { duration: 0 }
                : {
                    delay: ROLL_DELAY,
                    duration: ROLL_DURATION,
                    times: [0, 0.16, 1],
                    ease: ["easeOut", [0.65, 0, 0.35, 1]],
                  }
            }
          >
            <div
              className="absolute inset-0"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(180deg, #c9d0d8 0px, #dfe4e9 7px, #b9c2cc 15px, #8f9aa6 17px, #c9d0d8 18px)",
              }}
            />
            {/* Bottom rail and handle */}
            <div className="absolute inset-x-0 bottom-0 h-5 bg-[#7b8794]">
              <div className="absolute top-1.5 left-1/2 h-2 w-16 -translate-x-1/2 rounded-sm bg-[#5d6874]" />
            </div>
            {/* Taped note */}
            <div className="absolute top-[30%] left-1/2 w-[62%] max-w-64 -translate-x-1/2 -rotate-2 bg-paper px-4 py-3 text-center shadow-[0_2px_0_rgba(10,18,48,0.15)]">
              <span className="absolute -top-2 left-1/2 h-4 w-14 -translate-x-1/2 rotate-3 bg-signal/70" />
              <p className="font-[ui-serif,Georgia,serif] text-base leading-snug text-ink sm:text-lg">
                Sorry, we&apos;re not online yet.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function Drop({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 16" className={className} aria-hidden>
      <path d="M6 0C6 0 0 6.6 0 10a6 6 0 0012 0C12 6.6 6 0 6 0z" />
    </svg>
  );
}

function Wrench() {
  return (
    <svg viewBox="0 0 160 130" className="w-full" aria-hidden>
      {/* Pipe elbow */}
      <path d="M14 34h62a30 30 0 0130 30v62" fill="none" stroke="#c3ccd8" strokeWidth="26" />
      <path d="M14 34h62a30 30 0 0130 30v62" fill="none" stroke="#dfe5ed" strokeWidth="14" />
      <rect x="8" y="16" width="14" height="36" rx="3" fill="#9aa6b8" />
      <rect x="88" y="112" width="36" height="14" rx="3" fill="#9aa6b8" />
      {/* Wrench */}
      <g transform="rotate(-38 104 52)">
        <rect x="58" y="45" width="82" height="14" rx="7" fill="#12263f" />
        <path d="M132 34a20 20 0 100 36l-2-10h-10V44h10z" fill="#12263f" />
      </g>
      {/* Drip */}
      <path d="M44 62c0 0-7 8-7 12a7 7 0 0014 0c0-4-7-12-7-12z" fill="#c8102e" />
    </svg>
  );
}
