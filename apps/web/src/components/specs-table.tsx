import React from "react";
import { Cpu, Monitor, Battery, Wifi, Shield, Sliders } from "lucide-react";

interface SpecsTableProps {
  groupedSpecs: Record<string, Array<{ name: string; value: string }>>;
}

export function SpecsTable({ groupedSpecs }: SpecsTableProps) {
  const groups = Object.keys(groupedSpecs);

  if (groups.length === 0) {
    return (
      <div className="py-8 text-center text-studio-ink-muted text-sm border border-studio-border rounded-lg bg-white">
        No technical specifications listed for this model.
      </div>
    );
  }

  const getGroupIcon = (group: string) => {
    const lower = group.toLowerCase();
    if (lower.includes("performance") || lower.includes("cpu") || lower.includes("processor")) {
      return <Cpu className="h-3.5 w-3.5 text-studio-ink-secondary" />;
    }
    if (lower.includes("display") || lower.includes("screen")) {
      return <Monitor className="h-3.5 w-3.5 text-studio-ink-secondary" />;
    }
    if (lower.includes("battery") || lower.includes("power")) {
      return <Battery className="h-3.5 w-3.5 text-studio-ink-secondary" />;
    }
    if (lower.includes("connect") || lower.includes("wireless")) {
      return <Wifi className="h-3.5 w-3.5 text-studio-ink-secondary" />;
    }
    if (lower.includes("security")) {
      return <Shield className="h-3.5 w-3.5 text-studio-ink-secondary" />;
    }
    return <Sliders className="h-3.5 w-3.5 text-studio-ink-secondary" />;
  };

  return (
    <div className="space-y-5">
      {groups.map((group) => (
        <div
          key={group}
          className="rounded-lg bg-white border border-studio-border overflow-hidden"
        >
          <div className="flex items-center gap-2 px-5 py-3 bg-studio-canvas border-b border-studio-border">
            {getGroupIcon(group)}
            <h4 className="font-mono text-[11px] font-semibold text-studio-ink uppercase tracking-wider">
              {group}
            </h4>
          </div>

          <div className="divide-y divide-studio-border">
            {groupedSpecs[group].map((spec, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 sm:grid-cols-3 px-5 py-3 text-xs hover:bg-studio-canvas/50 transition-colors"
              >
                <div className="text-studio-ink-secondary font-medium sm:col-span-1">
                  {spec.name}
                </div>
                <div className="text-studio-ink font-mono sm:col-span-2 mt-0.5 sm:mt-0">
                  {spec.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
