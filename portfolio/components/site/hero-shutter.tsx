"use client";

import { motion, useReducedMotion, type Transition } from "motion/react";

const ROLL_DELAY = 0.45;
const ROLL_DURATION = 1.25;
const LIVE_AT = ROLL_DELAY + ROLL_DURATION + 0.1;

const menu = [
  { item: "Pandesal, bag of 10", price: "$5.00" },
  { item: "Ensaymada", price: "$3.50" },
  { item: "Sourdough loaf", price: "$8.00" },
];

/**
 * The hero's one orchestrated moment: a small business's website sits behind a roll-up
 * shutter. On load the shutter unlatches and rolls up, and the status flips from
 * "Not online" to "Live". Transform and opacity only.
 */
export function HeroShutter() {
  const reduce = useReducedMotion();
  const t = (delay: number, extra: Transition = {}): Transition => (reduce ? { duration: 0 } : { delay, ...extra });

  return (
    <div
      role="img"
      aria-label="Illustration: a bakery's website behind a closed shop shutter. The shutter rolls up and the site goes live."
      className="relative"
    >
      <noscript>
        <style>{`.shutter,.chip-off{display:none}.chip-on{opacity:1!important;transform:none!important}`}</style>
      </noscript>

      <div
        aria-hidden
        className="overflow-hidden rounded-screen border border-ink bg-ink shadow-[0_24px_48px_-24px_rgba(20,33,61,0.45)]"
      >
        {/* Browser bar */}
        <div className="flex items-center gap-3 px-3 py-2.5 sm:px-4">
          <div className="flex gap-1.5" aria-hidden>
            <span className="size-2.5 rounded-full bg-ink-soft" />
            <span className="size-2.5 rounded-full bg-ink-soft" />
            <span className="size-2.5 rounded-full bg-ink-soft" />
          </div>
          <div className="min-w-0 flex-1 truncate rounded-full bg-ink-soft px-3 py-1 text-sm text-steel-light">
            rosasbakery.com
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
        <div className="relative aspect-[4/3.7] overflow-hidden bg-[#fff8ee] sm:aspect-[16/11]">
          {/* The bakery's own site. Its colors and serif are the client's brand, not mine. */}
          <div className="absolute inset-0 flex flex-col p-4 font-[ui-serif,Georgia,serif] text-[#3b2417] sm:p-6">
            <div className="flex items-center justify-between">
              <span className="text-lg font-bold sm:text-xl">Rosa&apos;s Bakery</span>
              <span className="hidden gap-4 font-sans text-sm text-[#6b4a35] sm:flex">
                <span>Menu</span>
                <span>Order</span>
                <span>Visit</span>
              </span>
            </div>

            <div className="mt-4 grid flex-1 grid-cols-5 items-center gap-4 sm:mt-6">
              <div className="col-span-3">
                <p className="text-[1.35rem] leading-[1.1] font-bold sm:text-[2rem]">
                  Fresh bread from 5am, every day.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 sm:mt-4">
                  <span className="rounded-full bg-[#7a3b1d] px-3 py-1.5 font-sans text-xs font-semibold text-[#fff8ee] sm:text-sm">
                    Order for pickup
                  </span>
                  <span className="font-sans text-xs text-[#6b4a35] sm:text-sm">Open today until 6pm</span>
                </div>
              </div>
              <div className="col-span-2">
                <Loaf />
              </div>
            </div>

            <ul className="mt-3 grid grid-cols-1 gap-1 border-t border-[#ead9c3] pt-3 font-sans text-xs sm:grid-cols-3 sm:gap-3 sm:text-sm">
              {menu.map((m, i) => (
                <li key={m.item} className={`flex justify-between gap-2 ${i > 0 ? "max-sm:hidden" : ""}`}>
                  <span>{m.item}</span>
                  <span className="font-semibold">{m.price}</span>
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
            <div className="absolute top-[30%] left-1/2 w-[62%] max-w-64 -translate-x-1/2 -rotate-2 bg-paper px-4 py-3 text-center shadow-[0_2px_0_rgba(20,33,61,0.15)]">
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

function Loaf() {
  return (
    <svg viewBox="0 0 160 110" className="w-full" aria-hidden>
      <ellipse cx="80" cy="96" rx="70" ry="9" fill="#ead9c3" />
      <path d="M12 78c0-36 30-62 68-62s68 26 68 62c0 10-8 16-18 16H30c-10 0-18-6-18-16z" fill="#c98a4b" />
      <path
        d="M22 74c2-28 27-50 58-50s56 22 58 50"
        fill="none"
        stroke="#e3b17a"
        strokeWidth="6"
        strokeLinecap="round"
        opacity=".6"
      />
      <path d="M52 36l14 20M78 30l12 22M104 36l10 20" stroke="#8f5527" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}
