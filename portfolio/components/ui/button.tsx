import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost";
type Size = "md" | "lg";

const base =
  "group/button relative inline-flex items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap select-none " +
  "transition-[transform,background-color,border-color,color] duration-150 ease-out active:scale-[0.97] " +
  "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary: "bg-accent text-on-accent hover:bg-accent-hover",
  secondary: "border border-line-strong text-fg hover:border-fg hover:bg-raised",
  ghost: "text-fg underline decoration-line-strong underline-offset-[6px] hover:decoration-accent",
};

const sizes: Record<Size, string> = {
  md: "h-11 px-5 text-base",
  lg: "h-13 px-7 text-lg",
};

type Shared = { variant?: Variant; size?: Size; loading?: boolean };

export function buttonClasses({ variant = "primary", size = "md" }: { variant?: Variant; size?: Size } = {}) {
  return cn(base, variants[variant], variant === "ghost" ? "h-auto px-0" : sizes[size]);
}

function Spinner() {
  return <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />;
}

function Content({ loading, children }: { loading?: boolean; children: ReactNode }) {
  return (
    <>
      {loading && <Spinner />}
      {children}
    </>
  );
}

export function ButtonLink({
  variant,
  size,
  loading,
  className,
  children,
  ...props
}: ComponentProps<typeof Link> & Shared) {
  return (
    <Link {...props} className={cn(buttonClasses({ variant, size }), className)}>
      <Content loading={loading}>{children}</Content>
    </Link>
  );
}

export function Button({
  variant,
  size,
  loading,
  className,
  children,
  disabled,
  ...props
}: ComponentProps<"button"> & Shared) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonClasses({ variant, size }), className)}
    >
      <Content loading={loading}>{children}</Content>
    </button>
  );
}

/** A plain text link with an underline that turns orange on hover. */
export function TextLink({ className, children, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      className={cn(
        "font-medium underline decoration-line-strong underline-offset-[6px] transition-colors duration-150 hover:decoration-accent",
        className,
      )}
    >
      {children}
    </Link>
  );
}
