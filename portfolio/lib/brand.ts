/**
 * The StudioVertix mark: an inverted triangle cut into a V and an S. One path, drawn on a
 * 100 × 82.3 box. Every stroke has the same width and runs at one of the triangle's two angles.
 * app/icon.svg repeats this path (static file), so change both together.
 */
export const markPath =
  "M0 0H18.28L50 52.21L54.3 45.14L26.88 0H100L76.36 38.91L67.22 23.87L72.36 15.4H54.52L72.58 45.14L50 82.3Z";

export const markViewBox = "0 0 100 82.3";

/** Width ÷ height, for sizing the mark from a height. */
export const markRatio = 100 / 82.3;
