import Image from "next/image";

export type MarqueeItem = { src: string; alt: string };

/**
 * A slow, continuous strip of screenshots. The list is rendered twice and shifted by half its width,
 * so the loop is seamless. Hovering pauses it; reduced motion stops it. Decorative: the same work is
 * linked properly in the sections below, so the strip is hidden from screen readers.
 */
export function WorkMarquee({ items }: { items: MarqueeItem[] }) {
  if (items.length === 0) return null;
  const loop = [...items, ...items];
  return (
    <div
      aria-hidden
      className="group relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)] py-2"
    >
      <ul
        className="flex w-max animate-marquee gap-4 group-hover:[animation-play-state:paused] md:gap-6"
        style={{ "--marquee-duration": `${items.length * 7}s` } as React.CSSProperties}
      >
        {loop.map((item, i) => (
          <li
            key={`${item.src}-${i}`}
            className="relative aspect-[16/10] w-[17rem] shrink-0 overflow-hidden rounded-card border border-line bg-surface md:w-[24rem]"
          >
            <Image
              src={item.src}
              alt=""
              fill
              sizes="(min-width: 768px) 384px, 272px"
              className="object-cover object-top"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
