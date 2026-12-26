import * as React from "react";
import { cn } from "../lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-md border border-studio-border-strong bg-white px-3 py-2 text-sm text-studio-ink ring-offset-studio-canvas file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-studio-ink-muted focus-visible:outline-none focus-visible:border-studio-ink focus-visible:ring-1 focus-visible:ring-studio-ink disabled:cursor-not-allowed disabled:opacity-50 transition-colors duration-150",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
