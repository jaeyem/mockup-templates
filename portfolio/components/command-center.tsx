"use client";

import { Command } from "cmdk";
import { AnimatePresence, m } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import { Dialog } from "radix-ui";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { adminNavGroups } from "@/components/admin/admin-nav";
import { dashNav } from "@/components/dashboard/nav";
import { authClient } from "@/lib/auth/client";
import { navItems } from "@/lib/nav";
import { setRegion } from "@/lib/region";
import { cn } from "@/lib/utils";

/* ───────────────────────── Shortcuts ───────────────────────── */

/** "G then a letter" jumps. The dashboard ones only apply to signed-in visitors. */
const jumps: { key: string; href: string; label: string; signedIn?: boolean }[] = [
  { key: "h", href: "/", label: "Home" },
  { key: "w", href: "/work", label: "Work" },
  { key: "t", href: "/templates", label: "Templates" },
  { key: "p", href: "/pricing", label: "Pricing" },
  { key: "c", href: "/contact", label: "Contact" },
  { key: "d", href: "/dashboard", label: "Your dashboard", signedIn: true },
  { key: "m", href: "/dashboard/messages", label: "Messages", signedIn: true },
  { key: "s", href: "/dashboard/settings", label: "Settings", signedIn: true },
];

function isTyping(target: EventTarget | null) {
  return target instanceof HTMLElement && Boolean(target.closest("input, textarea, select, [contenteditable='true']"));
}

function Keys({ children }: { children: ReactNode }) {
  return <span className="flex shrink-0 items-center gap-1 text-xs text-muted">{children}</span>;
}

function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-grid h-6 min-w-6 place-items-center rounded-[6px] border border-line bg-raised px-1.5 font-sans text-xs text-fg">
      {children}
    </kbd>
  );
}

/* ───────────────────────── Shared dialog frame ───────────────────────── */

function Sheet({
  open,
  onOpenChange,
  title,
  description,
  className,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <m.div
                className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-[2px]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
              />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount>
              <m.div
                className={cn(
                  "fixed top-[12vh] left-1/2 z-[70] w-[min(92vw,38rem)] -translate-x-1/2 overflow-hidden rounded-card border border-line bg-surface shadow-2xl outline-none",
                  className,
                )}
                initial={{ opacity: 0, scale: 0.97, y: -8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.12 } }}
                transition={{ duration: 0.22 }}
              >
                <Dialog.Title className="sr-only">{title}</Dialog.Title>
                <Dialog.Description className="sr-only">{description}</Dialog.Description>
                {children}
              </m.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}

/* ───────────────────────── The palette ───────────────────────── */

type SearchIndex = {
  templates: { slug: string; name: string; businessType: string }[];
  projects: { slug: string; title: string; category: string }[];
};

function Item({
  onSelect,
  value,
  hint,
  children,
}: {
  onSelect: () => void;
  value: string;
  hint?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Command.Item
      value={value}
      onSelect={onSelect}
      className="flex min-h-11 cursor-pointer items-center justify-between gap-4 rounded-field px-3 text-base text-muted data-[selected=true]:bg-raised data-[selected=true]:text-fg"
    >
      <span className="min-w-0 truncate">{children}</span>
      {hint}
    </Command.Item>
  );
}

const groupClass =
  "[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:text-sm [&_[cmdk-group-heading]]:text-muted";

function Palette({
  open,
  onOpenChange,
  onShowShortcuts,
  signedIn,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onShowShortcuts: () => void;
  signedIn: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [index, setIndex] = useState<SearchIndex | null>(null);
  const requested = useRef(false);

  // The templates and case studies load the first time the palette opens.
  useEffect(() => {
    if (!open || requested.current) return;
    requested.current = true;
    fetch("/api/search")
      .then((r) => (r.ok ? (r.json() as Promise<SearchIndex>) : null))
      .then((data) => data && setIndex(data))
      .catch(() => {
        requested.current = false;
      });
  }, [open]);

  const run = (action: () => void) => {
    onOpenChange(false);
    action();
  };
  const go = (href: string) => run(() => router.push(href));
  const inAdmin = pathname.startsWith("/admin");
  const inDashboard = pathname.startsWith("/dashboard");

  const sitePages = [{ href: "/", label: "Home" }, ...navItems];
  const jumpKey = (href: string) => jumps.find((j) => j.href === href)?.key;
  const hintFor = (href: string) => {
    const key = jumpKey(href);
    if (!key) return undefined;
    return (
      <Keys>
        <Kbd>G</Kbd>
        <Kbd>{key.toUpperCase()}</Kbd>
      </Keys>
    );
  };

  const dashboardGroup = signedIn && (
    <Command.Group heading="Your dashboard" className={groupClass}>
      {dashNav.map((i) => (
        <Item key={i.href} value={`dashboard ${i.label}`} onSelect={() => go(i.href)} hint={hintFor(i.href)}>
          {i.label}
        </Item>
      ))}
    </Command.Group>
  );

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title="Search and jump"
      description="Find a page, template or case study."
    >
      <Command label="Search and jump" loop>
        <Command.Input
          placeholder="Search pages, templates and projects"
          className="h-14 w-full border-b border-line bg-transparent px-5 text-lg text-fg outline-none placeholder:text-muted"
        />
        <Command.List className="max-h-[min(60vh,26rem)] overflow-y-auto overscroll-contain p-2">
          <Command.Empty className="px-3 py-8 text-center text-base text-muted">
            Nothing matches. Try a trade, like &ldquo;plumbing&rdquo;.
          </Command.Empty>

          {inAdmin && (
            <Command.Group heading="Admin" className={groupClass}>
              {adminNavGroups.flat().map((i) => (
                <Item key={i.href} value={`admin ${i.label}`} onSelect={() => go(i.href)}>
                  {i.label}
                </Item>
              ))}
            </Command.Group>
          )}
          {inDashboard && dashboardGroup}

          <Command.Group heading="Pages" className={groupClass}>
            {sitePages.map((p) => (
              <Item key={p.href} value={`page ${p.label}`} onSelect={() => go(p.href)} hint={hintFor(p.href)}>
                {p.label}
              </Item>
            ))}
          </Command.Group>

          {!inDashboard && dashboardGroup}

          {index && index.templates.length > 0 && (
            <Command.Group heading="Templates" className={groupClass}>
              {index.templates.map((t) => (
                <Item
                  key={t.slug}
                  value={`template ${t.name} ${t.businessType}`}
                  onSelect={() => go(`/templates/${t.slug}`)}
                  hint={<span className="shrink-0 text-sm text-muted">{t.businessType}</span>}
                >
                  {t.name}
                </Item>
              ))}
            </Command.Group>
          )}
          {index && index.projects.length > 0 && (
            <Command.Group heading="Case studies" className={groupClass}>
              {index.projects.map((p) => (
                <Item
                  key={p.slug}
                  value={`project ${p.title} ${p.category}`}
                  onSelect={() => go(`/work/${p.slug}`)}
                  hint={<span className="shrink-0 text-sm text-muted">{p.category}</span>}
                >
                  {p.title}
                </Item>
              ))}
            </Command.Group>
          )}

          <Command.Group heading="Actions" className={groupClass}>
            <Item value="start a project contact" onSelect={() => go("/contact")}>
              Start a project
            </Item>
            <Item value="show prices in US dollars united states" onSelect={() => run(() => setRegion("us"))}>
              Show prices in US dollars
            </Item>
            <Item value="show prices in Australian dollars australia" onSelect={() => run(() => setRegion("au"))}>
              Show prices in Australian dollars
            </Item>
            {!signedIn && (
              <Item value="sign in log in account" onSelect={() => go("/login")}>
                Sign in
              </Item>
            )}
            <Item
              value="keyboard shortcuts help"
              onSelect={() => run(onShowShortcuts)}
              hint={
                <Keys>
                  <Kbd>?</Kbd>
                </Keys>
              }
            >
              Keyboard shortcuts
            </Item>
          </Command.Group>
        </Command.List>
      </Command>
    </Sheet>
  );
}

/* ───────────────────────── Shortcut help ───────────────────────── */

function ShortcutHelp({
  open,
  onOpenChange,
  signedIn,
  mod,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  signedIn: boolean;
  mod: string;
}) {
  const rows: { keys: string[]; label: string }[] = [
    { keys: [mod, "K"], label: "Search pages, templates and projects" },
    { keys: ["?"], label: "Show these shortcuts" },
    ...jumps
      .filter((j) => signedIn || !j.signedIn)
      .map((j) => ({ keys: ["G", j.key.toUpperCase()], label: `Go to ${j.label.toLowerCase()}` })),
    { keys: ["Esc"], label: "Close a dialog, menu or this list" },
  ];
  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title="Keyboard shortcuts"
      description="Keys that work anywhere on the site, except while typing."
    >
      <div className="p-6">
        <h2 className="text-xl font-medium" aria-hidden>
          Keyboard shortcuts
        </h2>
        <p className="mt-1 text-base text-muted">They work anywhere except while you&apos;re typing in a field.</p>
        <dl className="mt-5 divide-y divide-line border-y border-line">
          {rows.map((r) => (
            <div key={r.label} className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-base">{r.label}</dt>
              <dd>
                <Keys>
                  {r.keys.map((k, i) => (
                    <span key={k} className="flex items-center gap-1">
                      {i > 0 && r.keys[0] === "G" && <span className="px-0.5">then</span>}
                      <Kbd>{k}</Kbd>
                    </span>
                  ))}
                </Keys>
              </dd>
            </div>
          ))}
        </dl>
        <div className="mt-5 flex justify-end">
          <Dialog.Close className="h-11 rounded-full border border-line px-5 text-base transition-colors hover:border-line-strong">
            Close
          </Dialog.Close>
        </div>
      </div>
    </Sheet>
  );
}

/* ───────────────────────── Wiring ───────────────────────── */

/**
 * The command palette (⌘K or Ctrl+K) and the keyboard shortcuts: ? lists them, G then a letter jumps to a
 * page, Esc closes whatever is open. None of them fire while typing in a field. Mounted once for the whole app.
 */
export function CommandCenter() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const signedIn = Boolean(session?.user);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [mod, setMod] = useState("Ctrl");
  const pendingG = useRef<number | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the platform is only known in the browser
    if (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) setMod("⌘");
  }, []);

  const showShortcuts = useCallback(() => setHelpOpen(true), []);

  useEffect(() => {
    const clearG = () => {
      if (pendingG.current) window.clearTimeout(pendingG.current);
      pendingG.current = null;
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setHelpOpen(false);
        setPaletteOpen((v) => !v);
        return;
      }
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return;
      if (document.querySelector("[role='dialog']")) return; // a dialog handles its own keys

      if (pendingG.current) {
        const jump = jumps.find((j) => j.key === e.key.toLowerCase() && (signedIn || !j.signedIn));
        clearG();
        if (jump) {
          e.preventDefault();
          router.push(jump.href);
        }
        return;
      }
      if (e.key === "?") {
        e.preventDefault();
        setHelpOpen(true);
      } else if (e.key === "g" || e.key === "G") {
        pendingG.current = window.setTimeout(clearG, 1200);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      clearG();
    };
  }, [router, signedIn]);

  return (
    <>
      <Palette open={paletteOpen} onOpenChange={setPaletteOpen} onShowShortcuts={showShortcuts} signedIn={signedIn} />
      <ShortcutHelp open={helpOpen} onOpenChange={setHelpOpen} signedIn={signedIn} mod={mod} />
    </>
  );
}

/** Opens the palette from a button (for pointers and touch): it listens for the same shortcut. */
export function openCommandPalette() {
  window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true, metaKey: true }));
}
