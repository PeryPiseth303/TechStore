"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-studio-ink focus-visible:ring-offset-2 focus-visible:ring-offset-studio-canvas disabled:pointer-events-none disabled:opacity-45 active:translate-y-[0.5px]",
  {
    variants: {
      variant: {
        default:
          "bg-studio-ink text-studio-canvas hover:bg-[#2a2926] shadow-studio-xs",
        glow:
          "bg-studio-ink text-studio-canvas hover:bg-[#2a2926] shadow-studio-xs",
        signal:
          "bg-studio-signal text-white hover:bg-studio-signal-hover shadow-studio-xs",
        destructive:
          "bg-[#b93226] text-white hover:bg-[#9c281e] shadow-studio-xs",
        outline:
          "border border-studio-border-strong bg-transparent text-studio-ink hover:bg-studio-subtle",
        secondary:
          "bg-studio-subtle text-studio-ink border border-studio-border hover:bg-studio-muted",
        ghost:
          "text-studio-ink-secondary hover:bg-studio-subtle hover:text-studio-ink",
        link:
          "text-studio-ink underline underline-offset-4 hover:text-studio-signal",
        glass:
          "border border-studio-border-strong bg-white text-studio-ink hover:bg-studio-subtle shadow-studio-xs",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3.5 text-xs",
        lg: "h-11 rounded-md px-6 text-sm font-semibold",
        icon: "h-10 w-10",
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

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
