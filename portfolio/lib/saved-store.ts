"use client";

import { setTemplateSaved } from "@/lib/actions/workspace";

/**
 * Which templates the visitor has saved, shared by every heart on the page. Loaded once from /api/me/saved;
 * toggles update instantly and roll back if the server says no.
 */
type State = { ready: boolean; signedIn: boolean; ids: ReadonlySet<number> };

let state: State = { ready: false, signedIn: false, ids: new Set() };
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const set = (next: Partial<State>) => {
  state = { ...state, ...next };
  emit();
};

const PENDING_KEY = "sv-pending-save";

export function subscribeSaved(listener: () => void) {
  listeners.add(listener);
  loading ??= load();
  return () => listeners.delete(listener);
}

export const savedSnapshot = () => state;
// One object, so React sees the same server snapshot every time it asks.
const serverState: State = { ready: false, signedIn: false, ids: new Set() };
export const serverSavedSnapshot = (): State => serverState;

async function load() {
  try {
    const res = await fetch("/api/me/saved", { cache: "no-store" });
    const body = (await res.json()) as { signedIn: boolean; ids: number[] };
    set({ ready: true, signedIn: body.signedIn, ids: new Set(body.ids) });
    if (body.signedIn) await finishPendingSave();
  } catch {
    set({ ready: true });
  }
}

/** A heart tapped while signed out: saved now that they're back and signed in. */
async function finishPendingSave() {
  let pending: number | null = null;
  try {
    pending = Number(sessionStorage.getItem(PENDING_KEY)) || null;
    sessionStorage.removeItem(PENDING_KEY);
  } catch {}
  if (!pending || state.ids.has(pending)) return;
  const ok = await toggleSaved(pending, true);
  if (ok) {
    const { toast } = await import("sonner");
    toast.success("Saved to your dashboard", {
      // A plain module with no router: a full navigation is fine for this one-off link.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      action: { label: "View", onClick: () => location.assign("/dashboard/saved") },
    });
  }
}

export function rememberPendingSave(templateId: number) {
  try {
    sessionStorage.setItem(PENDING_KEY, String(templateId));
  } catch {}
}

export async function toggleSaved(templateId: number, saved: boolean): Promise<boolean> {
  const before = state.ids;
  const next = new Set(before);
  if (saved) next.add(templateId);
  else next.delete(templateId);
  set({ ids: next });
  const result = await setTemplateSaved(templateId, saved);
  if (!result.ok) {
    set({ ids: before });
    return false;
  }
  return true;
}
