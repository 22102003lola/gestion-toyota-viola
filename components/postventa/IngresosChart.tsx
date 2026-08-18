"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { formatARSCompacto, formatARS } from "@/lib/utils/formatters";
import type { ControlRow } from "@/lib/types";

const CANALES = [
  { nombre: "Taller Mecanico Total", label: "Taller" },
  { nombre: "Chapa y Pintura", label: "Chapa" },
  { nombre: "Garantias", label: "Garantías" },
  { nombre: "Venta Mostrador", label: "Mostrador" },
];

export function IngresosChart({ rows, loading }: { rows: ControlRow[]; loading: boolean }) {
  if (loading) return <Skeleton className="h-72 w-full rounded-xl" />;

  const data = CANALES.map((canal) => {
    const row = rows.find((r) => r.concepto.nombre === canal.nombre);
    return {
      canal: canal.label,
      Presupuesto: row?.presupuesto ?? null,
      Real: row?.es_sin_dato ? null : row?.real ?? null,
    };
  });

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" />
        <XAxis dataKey="canal" fontSize={12} />
        <YAxis fontSize={12} tickFormatter={(v) => formatARSCompacto(v)} width={70} />
        <Tooltip formatter={(v) => formatARS(Number(v))} />
        <Legend />
        <Bar dataKey="Presupuesto" fill="#8B1A1A" radius={[4, 4, 0, 0]} />
        <Bar dataKey="Real" fill="#EC091D" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
