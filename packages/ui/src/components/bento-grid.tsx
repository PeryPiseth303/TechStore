import * as React from "react";
import { cn } from "../lib/utils";

export interface BentoGridProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function BentoGrid({ className, children, ...props }: BentoGridProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 max-w-7xl mx-auto",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export interface BentoCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  span?: "col-span-1" | "col-span-2" | "col-span-3" | "col-span-4" | "row-span-2" | string;
  header?: React.ReactNode;
  icon?: React.ReactNode;
  title: React.ReactNode;
  description: React.ReactNode;
}

export function BentoCard({
  className,
  span = "col-span-1",
  header,
  icon,
  title,
  description,
  children,
  ...props
}: BentoCardProps) {
  return (
    <div
      className={cn(
        "group relative flex flex-col justify-between overflow-hidden rounded-lg border border-studio-border bg-white p-5 transition-colors duration-200 hover:border-studio-border-strong",
        span,
        className,
      )}
      {...props}
    >
      {header && <div className="mb-4 overflow-hidden rounded-md">{header}</div>}
      <div>
        {icon && <div className="mb-2 text-studio-ink-secondary">{icon}</div>}
        <div className="font-display font-semibold text-studio-ink text-lg tracking-tight mb-1">
          {title}
        </div>
        <div className="font-sans text-studio-ink-secondary text-sm leading-relaxed">
          {description}
        </div>
      </div>
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}
