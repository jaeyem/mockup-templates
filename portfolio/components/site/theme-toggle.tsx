"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";

/** Same key the inline script in app/layout.tsx reads before first paint. */
const STORAGE_KEY = "theme";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

const isDarkNow = () => document.documentElement.dataset.theme === "dark";
// The server can't know the visitor's theme, so the pressed state fills in after hydration.
const unknownOnServer = () => null;

/**
 * Switches between the light and night themes and remembers the choice.
 * Until someone picks, the site follows their device setting.
 */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const dark = useSyncExternalStore<boolean | null>(subscribe, isDarkNow, unknownOnServer);

  function toggle() {
    const next = isDarkNow() ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be blocked (private mode). The switch still works for this visit.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Dark theme"
      aria-pressed={dark ?? undefined}
      className={`grid size-10 place-items-center rounded-control transition-transform duration-150 hover:bg-concrete active:scale-95 ${className}`}
    >
      {/* Both icons render; CSS shows the right one, so there's no flash before hydration. */}
      <Moon aria-hidden strokeWidth={2.25} className="size-5 dark:hidden" />
      <Sun aria-hidden strokeWidth={2.25} className="hidden size-5 dark:block" />
    </button>
  );
}
