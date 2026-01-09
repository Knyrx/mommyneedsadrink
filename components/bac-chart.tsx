"use client";

import { format } from "date-fns";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { TimelinePoint } from "@/lib/types";
import { Card, CardHeader, CardTitle } from "./ui/card";

interface BacChartProps {
  timeline: TimelinePoint[];
}

export const BacChart = ({ timeline }: BacChartProps) => {
  if (!timeline.length) return null;
  const data = timeline.map((point) => ({
    timeLabel: format(new Date(point.time), "HH:mm"),
    bac: Number(point.bac.toFixed(4))
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>BAC über die Zeit (Simulation)</CardTitle>
      </CardHeader>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, left: 20, right: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="timeLabel" tick={{ fontSize: 12 }} />
            <YAxis
              domain={[0, "dataMax + 0.01"]}
              tickFormatter={(v) => v.toFixed(3)}
              tick={{ fontSize: 12 }}
              width={60}
              label={{ value: "% BAC", angle: -90, position: "insideLeft", offset: 10, style: { textAnchor: "middle" } }}
            />
            <Tooltip
              formatter={(value: number) => `${value.toFixed(4)} %`}
              labelFormatter={(label) => `Time ${label}`}
            />
            <ReferenceLine y={0} stroke="#94a3b8" />
            <Line
              type="monotone"
              dataKey="bac"
              stroke="#6366f1"
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

