"use client";

import * as React from "react";
import { cn } from "../lib/utils";

export interface GlowCardProps extends React.HTMLAttributes<HTMLDivElement> {
  glowColor?: string;
  enableTilt?: boolean;
}

export function GlowCard({
  children,
  className,
  glowColor: _glowColor,
  enableTilt: _enableTilt,
  ...props
}: GlowCardProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-lg border border-studio-border bg-white p-6 transition-colors duration-200 hover:border-studio-border-strong",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
