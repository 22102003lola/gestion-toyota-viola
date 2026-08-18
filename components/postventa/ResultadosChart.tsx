"use client";

import { useMemo } from "react";
import {
  BarChart,
  Bar,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { useConceptos } from "@/hooks/useConceptos";
import { useSeriesMensuales } from "@/hooks/useSeriesMensuales";
import { formatARS, formatARSCompacto } from "@/lib/utils/formatters";
import type { ControlRow } from "@/lib/types";

function buscar(rows: ControlRow[], nombre: string) {
  return rows.find((r) => r.concepto.nombre === nombre) ?? null;
}

function Waterfall({ rows }: { rows: ControlRow[] }) {
  const ingresos = buscar(rows, "TOTAL INGRESOS");
  const gastosFijos = buscar(rows, "TOTAL GASTOS FIJOS");
  const gastosVariables = buscar(rows, "TOTAL GASTOS VARIABLES");
  const gastosEstrategicos = buscar(rows, "TOTAL GASTOS ESTRATEGICOS");
  const resultadoBruto = buscar(rows, "RESULTADO BRUTO");
  const resultadoOperativo = buscar(rows, "RESULTADO OPERATIVO");

  if (!ingresos || !resultadoBruto || !resultadoOperativo) {
    return (
      <div className="flex h-72 items-center justify-center text-sm text-neutral-400">
        Sin datos suficientes para este período
      </div>
    );
  }

  const vIngresos = ingresos.real ?? 0;
  const vBruto = resultadoBruto.real ?? 0;
  const vGastos =
    (gastosFijos?.real ?? 0) + (gastosVariables?.real ?? 0) + (gastosEstrategicos?.real ?? 0);
  const vOperativo = resultadoOperativo.real ?? 0;

  const data = [
    { name: "Ingresos", base: 0, value: vIngresos, tipo: "total" as const },
    {
      name: "Costos",
      base: Math.min(vIngresos, vBruto),
      value: Math.abs(vIngresos - vBruto),
      tipo: "decrease" as const,
    },
    { name: "Resultado Bruto", base: 0, value: vBruto, tipo: "subtotal" as const },
    {
      name: "Gastos",
      base: Math.min(vBruto, vOperativo),
      value: Math.abs(vBruto - vOperativo || vGastos),
      tipo: "decrease" as const,
    },
    { name: "Resultado Operativo", base: 0, value: vOperativo, tipo: "subtotal" as const },
  ];

  const colorPorTipo: Record<string, string> = {
    total: "#16A34A",
    decrease: "#DC2626",
    subtotal: "#2D0A0A",
  };

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 16, right: 8, left: 8, bottom: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" />
        <XAxis dataKey="name" fontSize={12} />
        <YAxis fontSize={12} tickFormatter={(v) => formatARSCompacto(v)} width={70} />
        <Tooltip
          formatter={(v, n) => (n === "value" ? formatARS(Number(v)) : "")}
          labelFormatter={(label) => label}
        />
        <Bar dataKey="base" stackId="s" fill="transparent" />
        <Bar dataKey="value" stackId="s" radius={[4, 4, 0, 0]}>
          {data.map((d) => (
            <Cell key={d.name} fill={colorPorTipo[d.tipo]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

function SerieMensual({ periodoIds }: { periodoIds: number[] }) {
  const { conceptos } = useConceptos();
  const { periodosOrdenados, presupuestoMap, realMap, loading } = useSeriesMensuales(periodoIds);

  const data = useMemo(() => {
    const cBruto = conceptos.find((c) => c.nombre === "RESULTADO BRUTO");
    const cOperativo = conceptos.find((c) => c.nombre === "RESULTADO OPERATIVO");
    if (!cBruto || !cOperativo) return [];

    return periodosOrdenados.map((p) => ({
      mes: p.nombre_mes.split(" ")[0].slice(0, 3),
      "Resultado Bruto Real": realMap.get(cBruto.id)?.get(p.id) ?? null,
      "Resultado Bruto Ppto": presupuestoMap.get(cBruto.id)?.get(p.id) ?? null,
      "Resultado Operativo Real": realMap.get(cOperativo.id)?.get(p.id) ?? null,
      "Resultado Operativo Ppto": presupuestoMap.get(cOperativo.id)?.get(p.id) ?? null,
    }));
  }, [conceptos, periodosOrdenados, presupuestoMap, realMap]);

  if (loading) return <Skeleton className="h-72 w-full rounded-xl" />;

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" />
        <XAxis dataKey="mes" fontSize={12} />
        <YAxis fontSize={12} tickFormatter={(v) => formatARSCompacto(v)} width={70} />
        <Tooltip formatter={(v) => formatARS(Number(v))} />
        <Legend />
        <Line type="monotone" dataKey="Resultado Bruto Real" stroke="#EC091D" strokeWidth={2} dot />
        <Line
          type="monotone"
          dataKey="Resultado Bruto Ppto"
          stroke="#EC091D"
          strokeWidth={1.5}
          strokeDasharray="4 4"
          dot={false}
        />
        <Line type="monotone" dataKey="Resultado Operativo Real" stroke="#2D0A0A" strokeWidth={2} dot />
        <Line
          type="monotone"
          dataKey="Resultado Operativo Ppto"
          stroke="#2D0A0A"
          strokeWidth={1.5}
          strokeDasharray="4 4"
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function ResultadosChart({
  rows,
  periodoIds,
  loading,
}: {
  rows: ControlRow[];
  periodoIds: number[];
  loading: boolean;
}) {
  if (loading) return <Skeleton className="h-72 w-full rounded-xl" />;

  if (periodoIds.length <= 1) {
    return <Waterfall rows={rows} />;
  }
  return <SerieMensual periodoIds={periodoIds} />;
}
