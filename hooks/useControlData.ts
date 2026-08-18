"use client";

import { useMemo } from "react";
import { useConceptos } from "@/hooks/useConceptos";
import { usePresupuesto } from "@/hooks/usePresupuesto";
import { useRealDatos } from "@/hooks/useRealDatos";
import { calcularSemaforo, calcularVariacion } from "@/lib/utils/semaforo";
import type { ControlRow } from "@/lib/types";

function buscarConcepto(rows: ControlRow[], nombreExacto: string) {
  return rows.find((r) => r.concepto.nombre === nombreExacto) ?? null;
}

/**
 * Margen % concepts must be recalculated over multi-period totals rather
 * than summed/averaged, since they are ratios (Resultado / Total Ingresos).
 */
function recalcularMargenes(rows: ControlRow[], multiPeriodo: boolean) {
  if (!multiPeriodo) return;

  const totalIngresos = buscarConcepto(rows, "TOTAL INGRESOS");
  const resultadoBruto = buscarConcepto(rows, "RESULTADO BRUTO");
  const resultadoOperativo = buscarConcepto(rows, "RESULTADO OPERATIVO");

  for (const row of rows) {
    if (row.concepto.unidad !== "porcentaje") continue;
    const nombre = row.concepto.nombre.toLowerCase();
    const numerador = nombre.includes("operativo") ? resultadoOperativo : resultadoBruto;
    if (!totalIngresos || !numerador) continue;

    const recalc = (real: number | null, base: number | null) =>
      real !== null && base !== null && base !== 0 ? real / base : null;

    row.real = recalc(numerador.real, totalIngresos.real);
    row.presupuesto = recalc(numerador.presupuesto, totalIngresos.presupuesto);
    row.es_sin_dato = row.real === null;
    const { nominal, pct } = calcularVariacion(row.real, row.presupuesto);
    row.variacion_nominal = nominal;
    row.variacion_pct = pct;
    row.semaforo = calcularSemaforo(row.real, row.presupuesto, row.concepto.invert_sign);
    row.alerta = row.variacion_pct !== null && Math.abs(row.variacion_pct) > 0.1;
  }
}

export function useControlData(periodoIds: number[]) {
  const { conceptos, loading: loadingConceptos } = useConceptos();
  const { porConcepto: presupuestoPorConcepto, loading: loadingPresupuesto } =
    usePresupuesto(periodoIds);
  const { porConcepto: realPorConcepto, loading: loadingReal } = useRealDatos(periodoIds);

  const rows = useMemo<ControlRow[]>(() => {
    if (conceptos.length === 0) return [];

    const resultado = conceptos.map((concepto) => {
      const presupuestoAgg = presupuestoPorConcepto.get(concepto.id);
      const realAgg = realPorConcepto.get(concepto.id);

      const presupuesto = presupuestoAgg?.valor ?? null;
      const real = realAgg?.valor ?? null;
      const es_sin_dato = realAgg?.es_sin_dato ?? true;
      const es_parcial = realAgg?.es_parcial ?? false;

      const { nominal, pct } = es_sin_dato
        ? { nominal: null, pct: null }
        : calcularVariacion(real, presupuesto);

      const semaforo = es_sin_dato
        ? null
        : calcularSemaforo(real, presupuesto, concepto.invert_sign);

      const row: ControlRow = {
        concepto,
        presupuesto,
        real,
        es_sin_dato,
        es_parcial,
        variacion_nominal: nominal,
        variacion_pct: pct,
        semaforo,
        alerta: pct !== null && Math.abs(pct) > 0.1,
        nota: realAgg?.nota ?? null,
      };
      return row;
    });

    recalcularMargenes(resultado, periodoIds.length > 1);

    return resultado;
  }, [conceptos, presupuestoPorConcepto, realPorConcepto, periodoIds.length]);

  return {
    rows,
    loading: loadingConceptos || loadingPresupuesto || loadingReal,
  };
}
