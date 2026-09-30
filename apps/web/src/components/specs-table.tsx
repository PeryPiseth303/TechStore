import React from "react";
import { Cpu, Monitor, Battery, Wifi, Shield, Sliders } from "lucide-react";

interface SpecsTableProps {
  groupedSpecs: Record<string, Array<{ name: string; value: string }>>;
}

export function SpecsTable({ groupedSpecs }: SpecsTableProps) {
  const groups = Object.keys(groupedSpecs);

  if (groups.length === 0) {
    return (
      <div className="py-8 text-center text-neutral-500 text-sm">
        No technical specifications listed for this model.
      </div>
    );
  }

  const getGroupIcon = (group: string) => {
    const lower = group.toLowerCase();
    if (lower.includes("performance") || lower.includes("cpu") || lower.includes("processor")) {
      return <Cpu className="h-4 w-4 text-primary-400" />;
    }
    if (lower.includes("display") || lower.includes("screen")) {
      return <Monitor className="h-4 w-4 text-accent-cyan" />;
    }
    if (lower.includes("battery") || lower.includes("power")) {
      return <Battery className="h-4 w-4 text-emerald-400" />;
    }
    if (lower.includes("connect") || lower.includes("wireless")) {
      return <Wifi className="h-4 w-4 text-accent-violet" />;
    }
    if (lower.includes("security")) {
      return <Shield className="h-4 w-4 text-amber-400" />;
    }
    return <Sliders className="h-4 w-4 text-neutral-400" />;
  };

  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <div
          key={group}
          className="rounded-2xl bg-void-900 border border-white/10 overflow-hidden"
        >
          {/* Group Header */}
          <div className="flex items-center space-x-2.5 px-6 py-3.5 bg-void-850 border-b border-white/10">
            {getGroupIcon(group)}
            <h4 className="text-sm font-bold text-white uppercase tracking-wider font-display">
              {group}
            </h4>
          </div>

          {/* Specifications Rows */}
          <div className="divide-y divide-white/5">
            {groupedSpecs[group].map((spec, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 sm:grid-cols-3 px-6 py-3 text-xs hover:bg-white/2 transition-colors"
              >
                <div className="text-neutral-400 font-medium sm:col-span-1">
                  {spec.name}
                </div>
                <div className="text-white font-mono sm:col-span-2 mt-0.5 sm:mt-0 font-semibold">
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
