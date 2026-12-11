"use client";

import { LazyMotion } from "motion/react";

const loadDomMax = () => import("./dom-max").then((mod) => mod.default);

/**
 * Fetches Motion's layout features (layout, layoutId) once the page is interactive, so they never weigh on
 * the first load. Motion keeps loaded features in one registry for the whole page, so every `m` component
 * picks them up on its next render, even though they sit under the root LazyMotion with domAnimation.
 * Renders nothing: wrapping children in an async LazyMotion would leave them inert until the fetch ends.
 */
export function LayoutMotion() {
  return <LazyMotion features={loadDomMax}>{null}</LazyMotion>;
}
