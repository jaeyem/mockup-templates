"use client";

import { Plus } from "lucide-react";
import { Accordion as Primitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** shadcn/ui-style accordion on Radix, restyled. Height animates via Radix's content-height variable. */
export const Accordion = Primitive.Root;

export function AccordionItem({ className, ...props }: ComponentProps<typeof Primitive.Item>) {
  return <Primitive.Item className={cn("border-b border-line", className)} {...props} />;
}

export function AccordionTrigger({ className, children, ...props }: ComponentProps<typeof Primitive.Trigger>) {
  return (
    <Primitive.Header>
      <Primitive.Trigger
        className={cn(
          "group flex w-full items-center justify-between gap-6 py-6 text-left text-lg font-medium transition-colors duration-150 hover:text-accent md:text-xl",
          className,
        )}
        {...props}
      >
        {children}
        <span className="grid size-9 shrink-0 place-items-center rounded-full border border-line-strong transition-[transform,background-color,border-color,color] duration-300 ease-out group-hover:border-accent group-data-[state=open]:rotate-45 group-data-[state=open]:border-accent group-data-[state=open]:bg-accent group-data-[state=open]:text-on-accent">
          <Plus aria-hidden strokeWidth={2} className="size-4" />
        </span>
      </Primitive.Trigger>
    </Primitive.Header>
  );
}

export function AccordionContent({ className, children, ...props }: ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Content
      className="overflow-hidden data-[state=closed]:animate-[accordion-up_300ms_var(--ease-out)] data-[state=open]:animate-[accordion-down_300ms_var(--ease-out)]"
      {...props}
    >
      <div className={cn("measure pb-6 text-muted", className)}>{children}</div>
    </Primitive.Content>
  );
}
