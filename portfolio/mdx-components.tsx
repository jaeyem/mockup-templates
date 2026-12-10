import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

/** A heading with a "#" link to itself, shown on hover and keyboard focus. Ids come from rehype-slug. */
function anchored(Tag: "h2" | "h3") {
  return function Heading({ id, children }: ComponentProps<"h2">) {
    return (
      <Tag id={id} className="group/anchor scroll-mt-[calc(var(--header-h)+1.5rem)]">
        {children}
        {id && (
          <a
            href={`#${id}`}
            className="ml-2 inline-block text-accent no-underline opacity-0 transition-opacity group-hover/anchor:opacity-100 focus-visible:opacity-100"
            aria-label="Link to this section"
          >
            #
          </a>
        )}
      </Tag>
    );
  };
}

/** Internal links use the router; outside links open in a new tab. */
function MdxLink({ href = "", children }: ComponentProps<"a">) {
  if (href.startsWith("/")) return <Link href={href}>{children}</Link>;
  if (href.startsWith("#") || href.startsWith("mailto:")) return <a href={href}>{children}</a>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/** "The short version": the page's main points in a highlighted box at the top. */
export function ShortVersion({ children }: { children: ReactNode }) {
  return (
    <aside aria-labelledby="short-version" className="short-version not-first:mt-0">
      <h2 id="short-version">The short version</h2>
      {children}
    </aside>
  );
}

const components: MDXComponents = {
  h2: anchored("h2"),
  h3: anchored("h3"),
  a: MdxLink,
  ShortVersion,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
