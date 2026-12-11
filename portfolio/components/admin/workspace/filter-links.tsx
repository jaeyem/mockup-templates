import Link from "next/link";

/** The pill filters used across admin lists (status, unread). */
export function FilterLinks({
  label,
  current,
  options,
}: {
  label: string;
  current: string;
  options: { value: string; label: string; href: string }[];
}) {
  return (
    <nav aria-label={label} className="mb-6 flex flex-wrap gap-2">
      {options.map((o) => (
        <Link
          key={o.value}
          href={o.href}
          aria-current={current === o.value ? "page" : undefined}
          className="rounded-full border border-line-strong px-3.5 py-1.5 text-base transition-colors duration-150 hover:border-fg aria-[current=page]:border-fg aria-[current=page]:bg-fg aria-[current=page]:text-canvas"
        >
          {o.label}
        </Link>
      ))}
    </nav>
  );
}
