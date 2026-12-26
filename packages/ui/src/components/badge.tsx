import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-sm border px-2 py-0.5 text-[11px] font-medium tracking-wide transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-studio-border bg-studio-subtle text-studio-ink",
        secondary:
          "border-studio-border bg-white text-studio-ink-secondary",
        destructive:
          "border-[#f0c6c1] bg-[#fceeeb] text-[#b93226]",
        outline:
          "border-studio-border-strong bg-transparent text-studio-ink",
        neon:
          "border-studio-border bg-studio-subtle text-studio-ink font-mono",
        violet:
          "border-[#f0c6c1] bg-[#fdf2ee] text-studio-signal font-mono",
        success:
          "border-[#c3e3d1] bg-[#ebf5ef] text-[#1b6b46]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
