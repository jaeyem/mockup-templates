import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "dark" | "light";

const faces: Record<Variant, string> = {
  primary: "bg-signal text-navy",
  dark: "bg-ink text-paper",
  light: "bg-paper text-ink",
};

const bases: Record<Variant, string> = {
  primary: "bg-ink dark:bg-signal-deep",
  dark: "bg-ink-soft",
  light: "bg-ink",
};

/**
 * A button that sits on a solid base, like a sign on a post: it lifts on hover and
 * presses flat when clicked. Only `transform` animates.
 */
function Face({ variant, size, children }: { variant: Variant; size: "md" | "lg"; children: ReactNode }) {
  return (
    <span
      className={[
        "relative flex items-center justify-center gap-2 rounded-control font-semibold whitespace-nowrap",
        "-translate-y-[3px] transition-transform duration-150 ease-out",
        "group-hover:-translate-y-[5px] group-active:translate-y-0 group-active:duration-75",
        "group-disabled:translate-y-0 group-aria-disabled:translate-y-0",
        size === "lg" ? "px-6 py-3.5 text-lg" : "px-4 py-2.5 text-base",
        faces[variant],
      ].join(" ")}
    >
      {children}
    </span>
  );
}

const outer = "group relative inline-flex rounded-control align-middle disabled:cursor-not-allowed disabled:opacity-60";

type Shared = {
  variant?: Variant;
  size?: "md" | "lg";
  /** Use on ink backgrounds so the base stays visible. */ onDark?: boolean;
};
type LinkProps = ComponentProps<typeof Link> & Shared;

function baseFor(variant: Variant, onDark?: boolean) {
  return onDark && variant === "primary" ? "bg-signal-deep" : bases[variant];
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  onDark,
  className = "",
  children,
  ...props
}: LinkProps) {
  return (
    <Link {...props} className={`${outer} ${baseFor(variant, onDark)} ${className}`}>
      <Face variant={variant} size={size}>
        {children}
      </Face>
    </Link>
  );
}

type ButtonProps = ComponentProps<"button"> & Shared;

export function Button({ variant = "primary", size = "md", onDark, className = "", children, ...props }: ButtonProps) {
  return (
    <button {...props} className={`${outer} ${baseFor(variant, onDark)} ${className}`}>
      <Face variant={variant} size={size}>
        {children}
      </Face>
    </button>
  );
}

/** A plain text link whose underline grows from the left on hover. */
export function TextLink({ className = "", children, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link {...props} className={`group relative inline-block py-1 font-semibold ${className}`}>
      {children}
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-40 bg-current transition-transform duration-200 ease-out group-hover:scale-x-100"
      />
    </Link>
  );
}
