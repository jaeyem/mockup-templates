// The legal pages are MDX files that also export their title and dates.
declare module "@/content/legal/*.mdx" {
  import type { MDXProps } from "mdx/types";
  import type { JSX } from "react";

  export const meta: { title: string; description: string; updated: string; effective: string };
  export default function MDXContent(props: MDXProps): JSX.Element;
}
