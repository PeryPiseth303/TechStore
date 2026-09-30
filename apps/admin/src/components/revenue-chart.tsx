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
      <div className="h-72 flex items-center justify-center text-xs text-neutral-500">
        No sales data available for this timeframe.
      </div>
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          <defs>
            <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
            </linearGradient>
            <linearGradient id="orderGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
            </linearGradient>
          </defs>

          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />

          <XAxis
            dataKey="date"
            stroke="#737373"
            fontSize={11}
            tickLine={false}
            axisLine={{ stroke: "#ffffff10" }}
          />

          <YAxis
            stroke="#737373"
            fontSize={11}
            tickLine={false}
            axisLine={{ stroke: "#ffffff10" }}
            tickFormatter={(value) => `$${value}`}
          />

          <Tooltip
            content={({ active, payload, label }) => {
              if (active && payload && payload.length) {
                const rev = payload[0].value as number;
                const ord = payload[1]?.value as number;
                return (
                  <div className="rounded-xl bg-void-900 border border-white/10 p-3 shadow-xl text-xs space-y-1">
                    <div className="font-bold text-white mb-1">{label}</div>
                    <div className="text-primary-400 font-mono font-bold">
                      Revenue: {formatPrice(rev * 100)}
                    </div>
                    {ord !== undefined && (
                      <div className="text-accent-cyan font-mono">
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
            stroke="#6366f1"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#revenueGradient)"
          />
          <Area
            type="monotone"
            dataKey="orders"
            stroke="#06b6d4"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#orderGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
