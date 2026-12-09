/**
 * The hero's livery stripe: an orange band that runs along the bottom of the blue panel and
 * bends upward at a vertex, like the stripe on a work van. Same angle as the logo mark.
 * Decorative and static. Two shapes so the angle holds on both wide and tall screens.
 */
export function LiveryStripe() {
  return (
    <>
      <svg
        aria-hidden
        focusable="false"
        className="pointer-events-none absolute inset-0 hidden h-full w-full fill-signal lg:block"
        viewBox="0 0 1440 800"
        preserveAspectRatio="xMidYMax slice"
      >
        <path d="M0 712H850.4L1261.1 8H1316.7L878 760H0z" />
      </svg>
      <svg
        aria-hidden
        focusable="false"
        className="pointer-events-none absolute inset-0 h-full w-full fill-signal lg:hidden"
        viewBox="0 0 400 900"
        preserveAspectRatio="xMinYMax slice"
      >
        <path d="M0 858H250.2L400 601.2V648.8L264 882H0z" />
      </svg>
    </>
  );
}
