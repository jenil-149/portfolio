import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "creative-btn inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap border text-sm font-medium disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ink",
  {
    variants: {
      variant: {
        default:
          "border-ink bg-ink text-cream [--btn-accent:var(--color-orange)] [--btn-accent-ink:var(--color-accent-ink)]",
        orange:
          "border-accent-ink bg-accent-orange text-accent-ink [--btn-accent:var(--color-yellow)] [--btn-accent-ink:var(--color-accent-ink)]",
        purple:
          "border-accent-ink bg-accent-purple text-accent-ink [--btn-accent:var(--color-green)] [--btn-accent-ink:var(--color-accent-ink)]",
        green:
          "border-accent-ink bg-accent-green text-accent-ink [--btn-accent:var(--color-orange)] [--btn-accent-ink:var(--color-accent-ink)]",
        yellow:
          "border-accent-ink bg-accent-yellow text-accent-ink [--btn-accent:var(--color-purple)] [--btn-accent-ink:var(--color-accent-ink)]",
        outline:
          "border-ink bg-transparent text-ink [--btn-accent:var(--color-ink)] [--btn-accent-ink:var(--color-bg)]",
        ghost:
          "border-transparent bg-transparent text-ink [--btn-accent:var(--color-surface)] [--btn-accent-ink:var(--color-ink)]",
        link: "border-transparent text-ink underline decoration-muted-grey underline-offset-4 hover:decoration-ink before:hidden",
      },
      size: {
        default: "h-11 px-5 py-2.5",
        sm: "h-9 px-3.5 text-xs",
        lg: "h-12 px-6 text-sm",
        icon: "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
