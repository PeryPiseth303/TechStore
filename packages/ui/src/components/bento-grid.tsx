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
        "group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-void-900/60 p-6 backdrop-blur-xl transition-all duration-300 hover:border-primary-500/40 hover:shadow-glow-card",
        span,
        className,
      )}
      {...props}
    >
      {header && <div className="mb-4 overflow-hidden rounded-xl">{header}</div>}
      <div className="transition duration-200 group-hover:translate-x-1">
        {icon && <div className="mb-2 text-primary-400">{icon}</div>}
        <div className="font-sans font-bold text-neutral-100 text-lg mb-1">
          {title}
        </div>
        <div className="font-sans font-normal text-neutral-400 text-sm">
          {description}
        </div>
      </div>
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}
