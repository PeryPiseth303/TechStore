"use client";

import React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { formatPrice } from "../lib/utils";

interface RevenueChartProps {
  data: Array<{
    date: string;
    revenue: number;
    orders: number;
  }>;
}

export function RevenueChart({ data }: RevenueChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="h-72 flex items-center justify-center text-xs text-studio-ink-muted">
        No sales data available for this timeframe.
      </div>
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
        >
          <defs>
            <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#141413" stopOpacity={0.14} />
              <stop offset="95%" stopColor="#141413" stopOpacity={0.0} />
            </linearGradient>
            <linearGradient id="orderGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#d94e28" stopOpacity={0.16} />
              <stop offset="95%" stopColor="#d94e28" stopOpacity={0.0} />
            </linearGradient>
          </defs>

          <CartesianGrid strokeDasharray="2 4" stroke="#e6e2d9" vertical={false} />

          <XAxis
            dataKey="date"
            stroke="#87847b"
            fontSize={11}
            tickLine={false}
            axisLine={{ stroke: "#dfdcd3" }}
          />

          <YAxis
            stroke="#87847b"
            fontSize={11}
            tickLine={false}
            axisLine={{ stroke: "#dfdcd3" }}
            tickFormatter={(value) => `$${value}`}
          />

          <Tooltip
            content={({ active, payload, label }) => {
              if (active && payload && payload.length) {
                const rev = payload[0].value as number;
                const ord = payload[1]?.value as number;
                return (
                  <div className="rounded-md bg-white border border-studio-border-strong p-3 shadow-studio-md text-xs space-y-1">
                    <div className="font-semibold text-studio-ink">{label}</div>
                    <div className="text-studio-ink font-mono font-semibold tabular-nums">
                      Revenue: {formatPrice(rev * 100)}
                    </div>
                    {ord !== undefined && (
                      <div className="text-studio-signal font-mono tabular-nums">
                        Orders: {ord}
                      </div>
                    )}
                  </div>
                );
              }
              return null;
            }}
          />

          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#141413"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#revenueGradient)"
          />
          <Area
            type="monotone"
            dataKey="orders"
            stroke="#d94e28"
            strokeWidth={1.75}
            fillOpacity={1}
            fill="url(#orderGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
