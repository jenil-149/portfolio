import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "metadata inline-flex w-fit shrink-0 items-center justify-center gap-1.5 whitespace-nowrap border px-2.5 py-0.5 text-[10px] font-medium uppercase transition-colors",
  {
    variants: {
      variant: {
        default: "border-muted-grey bg-cream-soft text-ink",
        orange: "border-accent-ink/30 bg-accent-orange text-accent-ink",
        purple: "border-accent-ink/30 bg-accent-purple text-accent-ink",
        green: "border-accent-ink/30 bg-accent-green text-accent-ink",
        yellow: "border-accent-ink/30 bg-accent-yellow text-accent-ink",
        solid: "border-ink bg-ink text-cream",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
