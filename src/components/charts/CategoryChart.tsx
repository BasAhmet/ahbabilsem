"use client";

import { Bar, BarChart, CartesianGrid, PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export interface CatDatum { name: string; pct: number; total: number }

const short = (s: string) => (s.length > 14 ? s.slice(0, 13) + "…" : s);

/** 3 veya daha fazla konu varsa radar, azsa bar grafik. */
export default function CategoryChart({ data }: { data: CatDatum[] }) {
  const rows = data.map((d) => ({ ...d, label: short(d.name) }));
  return (
    <div className="h-72 w-full" role="img" aria-label="Konu bazlı başarı grafiği">
      <ResponsiveContainer>
        {rows.length >= 3 ? (
          <RadarChart data={rows} outerRadius="70%">
            <PolarGrid />
            <PolarAngleAxis dataKey="label" tick={{ fontSize: 13, fill: "#1E2150" }} />
            <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 11 }} angle={90} />
            <Tooltip formatter={(v) => [`%${v}`, "Başarı"]} />
            <Radar dataKey="pct" stroke="#2F3592" fill="#2F3592" fillOpacity={0.35} />
          </RadarChart>
        ) : (
          <BarChart data={rows}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 13 }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} unit="%" />
            <Tooltip formatter={(v) => [`%${v}`, "Başarı"]} />
            <Bar dataKey="pct" fill="#2F3592" radius={[8, 8, 0, 0]} />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
