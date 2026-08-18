"use client";

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { formatARS } from "@/lib/utils/formatters";
import type { ControlRow } from "@/lib/types";

const CANALES = [
  { nombre: "Taller Mecanico Total", label: "Taller", color: "#EC091D" },
  { nombre: "Chapa y Pintura", label: "Chapa", color: "#8B1A1A" },
  { nombre: "Garantias", label: "Garantías", color: "#F5EDED" },
  { nombre: "Venta Mostrador", label: "Mostrador", color: "#2D0A0A" },
];

export function DonutIngresos({ rows, loading }: { rows: ControlRow[]; loading: boolean }) {
  if (loading) return <Skeleton className="h-72 w-full rounded-xl" />;

  const data = CANALES.map((canal) => {
    const row = rows.find((r) => r.concepto.nombre === canal.nombre);
    const valor = row?.es_sin_dato ? 0 : row?.real ?? 0;
    return { ...canal, valor: Math.max(valor, 0) };
  }).filter((d) => d.valor > 0);

  if (data.length === 0) {
    return (
      <div className="flex h-72 items-center justify-center text-sm text-neutral-400">
        Sin datos reales para este período
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          dataKey="valor"
          nameKey="label"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={2}
        >
          {data.map((d) => (
            <Cell key={d.label} fill={d.color} stroke="#fff" />
          ))}
        </Pie>
        <Tooltip formatter={(v) => formatARS(Number(v))} />
        <Legend
          formatter={(value) => {
            const total = data.reduce((acc, d) => acc + d.valor, 0);
            const item = data.find((d) => d.label === value);
            const pct = item && total > 0 ? ((item.valor / total) * 100).toFixed(1) : "0.0";
            return `${value} (${pct}%)`;
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
