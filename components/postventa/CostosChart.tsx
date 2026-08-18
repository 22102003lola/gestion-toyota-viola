"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LabelList } from "recharts";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatARSCompacto, formatARS, formatPct } from "@/lib/utils/formatters";
import type { ControlRow } from "@/lib/types";

const CANALES = [
  { label: "Taller", ingreso: "Taller Mecanico Total", costo: "Costo Taller Mecanico" },
  { label: "Chapa", ingreso: "Chapa y Pintura", costo: "Costo Chapa y Pintura" },
  { label: "Garantías", ingreso: "Garantias", costo: "Costo Garantias" },
  { label: "Mostrador", ingreso: "Venta Mostrador", costo: "Costo Mostrador" },
];

function calcularMargenes(rows: ControlRow[]) {
  return CANALES.map((canal) => {
    const ingresoRow = rows.find((r) => r.concepto.nombre === canal.ingreso);
    const costoRow = rows.find((r) => r.concepto.nombre === canal.costo);
    const ingreso = ingresoRow?.es_sin_dato ? null : ingresoRow?.real ?? null;
    const costo = costoRow?.es_sin_dato ? null : costoRow?.real ?? null;
    const margen = ingreso !== null && costo !== null ? ingreso - costo : null;
    const margenPct = margen !== null && ingreso ? margen / ingreso : null;
    return { ...canal, ingreso, costo, margen, margenPct };
  });
}

export function CostosChart({ rows, loading }: { rows: ControlRow[]; loading: boolean }) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Skeleton className="h-72 rounded-xl lg:col-span-1" />
        <div className="grid grid-cols-2 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  const datos = calcularMargenes(rows);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={datos} margin={{ top: 24, right: 8, left: 8, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" />
          <XAxis dataKey="label" fontSize={12} />
          <YAxis fontSize={12} tickFormatter={(v) => formatARSCompacto(v)} width={70} />
          <Tooltip formatter={(v) => formatARS(Number(v))} />
          <Legend />
          <Bar dataKey="costo" name="Costo" stackId="a" fill="#8B1A1A" />
          <Bar dataKey="margen" name="Margen" stackId="a" fill="#16A34A" radius={[4, 4, 0, 0]}>
            <LabelList
              dataKey="margenPct"
              position="top"
              formatter={(v) => (typeof v === "number" ? formatPct(v) : "")}
              className="fill-neutral-600 text-xs"
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      <div className="grid grid-cols-2 gap-3">
        {datos.map((d) => (
          <Card key={d.label} className="gap-1 border-none bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              Margen {d.label}
            </p>
            <p className="text-2xl font-bold text-viola-burg">{formatPct(d.margenPct)}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
