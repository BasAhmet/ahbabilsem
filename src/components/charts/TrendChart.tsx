"use client";

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { TrendPoint } from "@/lib/stats";

export default function TrendChart({ data }: { data: TrendPoint[] }) {
  return (
    <div className="h-64 w-full" role="img" aria-label="Denemelere göre başarı değişimi">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ left: -10, right: 12, top: 8 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="no" tick={{ fontSize: 13 }} allowDecimals={false} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} unit="%" />
          <Tooltip
            labelFormatter={(no, p) => `${no}. deneme${p?.[0]?.payload?.date ? `, ${p[0].payload.date}` : ""}`}
            formatter={(v) => [`%${v}`, "Başarı"]}
          />
          <Line type="monotone" dataKey="pct" stroke="#2F3592" strokeWidth={3} dot={{ r: 5, fill: "#FFC83D", stroke: "#2F3592", strokeWidth: 2 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
