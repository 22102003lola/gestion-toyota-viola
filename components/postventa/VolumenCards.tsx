"use client";

import { ArrowUp, ArrowDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SinDato } from "@/components/shared/SinDato";
import { formatUnidades, formatPct } from "@/lib/utils/formatters";
import { calcularVariacion } from "@/lib/utils/semaforo";
import type { ControlRow } from "@/lib/types";
import { cn } from "@/lib/utils";

interface TarjetaVolumen {
  label: string;
  real: number | null;
  presupuesto: number | null;
  es_sin_dato: boolean;
}

function combinar(rows: ControlRow[], nombres: string[]): TarjetaVolumen | null {
  const encontradas = nombres
    .map((n) => rows.find((r) => r.concepto.nombre === n))
    .filter((r): r is ControlRow => Boolean(r));

  if (encontradas.length === 0) return null;

  const sinDato = encontradas.every((r) => r.es_sin_dato);
  const real = sinDato
    ? null
    : encontradas.reduce((acc, r) => acc + (r.real ?? 0), 0);
  const presupuesto = encontradas.some((r) => r.presupuesto !== null)
    ? encontradas.reduce((acc, r) => acc + (r.presupuesto ?? 0), 0)
    : null;

  return { label: "", real, presupuesto, es_sin_dato: sinDato };
}

function Tarjeta({ label, data }: { label: string; data: TarjetaVolumen | null }) {
  if (!data) return null;
  const { nominal, pct } = calcularVariacion(data.real, data.presupuesto);
  const subio = (nominal ?? 0) >= 0;

  return (
    <Card className="gap-1 border-none bg-white p-4 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
        {label}
      </p>
      {data.es_sin_dato ? (
        <div className="py-1">
          <SinDato />
        </div>
      ) : (
        <>
          <p className="text-2xl font-bold text-viola-burg">{formatUnidades(data.real)}</p>
          <div className="flex items-center gap-1 text-xs text-neutral-500">
            <span>vs {formatUnidades(data.presupuesto)}</span>
            {subio ? (
              <ArrowUp size={12} className="text-semaforo-verde-txt" />
            ) : (
              <ArrowDown size={12} className="text-semaforo-rojo-txt" />
            )}
          </div>
          <p className={cn("text-sm font-semibold", subio ? "text-semaforo-verde-txt" : "text-semaforo-rojo-txt")}>
            {pct !== null ? `${pct >= 0 ? "+" : ""}${formatPct(pct)}` : "—"}
          </p>
        </>
      )}
    </Card>
  );
}

export function VolumenCards({ rows, loading }: { rows: ControlRow[]; loading: boolean }) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
      </div>
    );
  }

  const tarjetas: { label: string; data: TarjetaVolumen | null }[] = [
    { label: "CPUS", data: combinar(rows, ["CPUS Totales"]) },
    { label: "TUS", data: combinar(rows, ["TUS Total"]) },
    { label: "BPUS", data: combinar(rows, ["BPUS"]) },
    { label: "TUS Garantías", data: combinar(rows, ["TUS Garantias"]) },
    { label: "TUS CI", data: combinar(rows, ["TUS CI Otros", "TUS CI MOV"]) },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {tarjetas.map((t) => (
        <Tarjeta key={t.label} label={t.label} data={t.data} />
      ))}
    </div>
  );
}
