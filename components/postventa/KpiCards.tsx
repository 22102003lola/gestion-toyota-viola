"use client";

import { ArrowUp, ArrowDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Semaforo } from "@/components/shared/Semaforo";
import { Parcial } from "@/components/shared/Parcial";
import { SinDato } from "@/components/shared/SinDato";
import { formatValorConceptual, formatPct } from "@/lib/utils/formatters";
import { SEMAFORO_BG, SEMAFORO_TXT } from "@/lib/utils/semaforo";
import type { ControlRow } from "@/lib/types";
import { cn } from "@/lib/utils";

const KPI_NOMBRES = ["TOTAL INGRESOS", "RESULTADO BRUTO", "RESULTADO OPERATIVO", "Margen Operativo %"];

function KpiCard({ row }: { row: ControlRow }) {
  const bg = row.semaforo ? SEMAFORO_BG[row.semaforo] : "bg-white";
  const txt = row.semaforo ? SEMAFORO_TXT[row.semaforo] : "text-neutral-500";
  const subio = (row.variacion_nominal ?? 0) >= 0;

  return (
    <Card className={cn("gap-2 border-none p-4 shadow-sm", row.semaforo ? `${bg}/40` : "bg-white")}>
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
          {row.concepto.nombre}
        </p>
        {row.es_parcial && <Parcial />}
      </div>

      {row.es_sin_dato ? (
        <div className="py-2">
          <SinDato />
        </div>
      ) : (
        <>
          <p className="text-2xl font-bold text-viola-burg">
            {formatValorConceptual(row.real, row.concepto.unidad)}
          </p>
          <div className="flex items-center gap-1 text-xs text-neutral-500">
            <span>Ppto: {formatValorConceptual(row.presupuesto, row.concepto.unidad)}</span>
            {subio ? (
              <ArrowUp size={12} className="text-neutral-400" />
            ) : (
              <ArrowDown size={12} className="text-neutral-400" />
            )}
          </div>
          <div className="mt-1 flex items-center gap-2">
            <span className={cn("text-sm font-semibold", txt)}>
              {row.variacion_pct !== null
                ? `${row.variacion_pct >= 0 ? "+" : ""}${formatPct(row.variacion_pct)}`
                : "—"}
            </span>
            <Semaforo color={row.semaforo} />
          </div>
        </>
      )}
    </Card>
  );
}

export function KpiCards({ rows, loading }: { rows: ControlRow[]; loading: boolean }) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-xl" />
        ))}
      </div>
    );
  }

  const kpis = KPI_NOMBRES.map((nombre) => rows.find((r) => r.concepto.nombre === nombre)).filter(
    (r): r is ControlRow => Boolean(r)
  );

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {kpis.map((row) => (
        <KpiCard key={row.concepto.id} row={row} />
      ))}
    </div>
  );
}
