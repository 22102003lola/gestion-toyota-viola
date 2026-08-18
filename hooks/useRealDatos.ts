"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { RealDato } from "@/lib/types";

export interface RealAgregado {
  valor: number | null;
  es_sin_dato: boolean;
  es_parcial: boolean;
  nota: string | null;
  fuente: string | null;
}

export function useRealDatos(periodoIds: number[]) {
  const [porConcepto, setPorConcepto] = useState<Map<number, RealAgregado>>(new Map());
  const [filas, setFilas] = useState<RealDato[]>([]);
  const [loading, setLoading] = useState(true);
  const periodoIdsKey = periodoIds.join(",");

  useEffect(() => {
    let activo = true;

    (async () => {
      if (periodoIdsKey.length === 0) {
        if (activo) {
          setPorConcepto(new Map());
          setFilas([]);
          setLoading(false);
        }
        return;
      }

      if (activo) setLoading(true);
      const supabase = createClient();
      const ids = periodoIdsKey.split(",").map(Number);
      const { data } = await supabase.from("real_datos").select("*").in("periodo_id", ids);
      if (!activo) return;

      const rows = (data ?? []) as RealDato[];
      setFilas(rows);

      const porConceptoTemp = new Map<number, RealDato[]>();
      for (const row of rows) {
        const lista = porConceptoTemp.get(row.concepto_id) ?? [];
        lista.push(row);
        porConceptoTemp.set(row.concepto_id, lista);
      }

      const agregado = new Map<number, RealAgregado>();
      for (const [conceptoId, filasConcepto] of porConceptoTemp) {
        const totalPeriodos = ids.length;
        const faltantes = totalPeriodos - filasConcepto.length;
        const sinDatoCount =
          faltantes + filasConcepto.filter((f) => f.es_sin_dato || f.valor === null).length;

        const valoresValidos = filasConcepto
          .filter((f) => f.valor !== null)
          .map((f) => f.valor as number);

        const valor = valoresValidos.length > 0
          ? valoresValidos.reduce((acc, v) => acc + v, 0)
          : null;

        agregado.set(conceptoId, {
          valor,
          es_sin_dato: sinDatoCount === totalPeriodos,
          es_parcial:
            (sinDatoCount > 0 && sinDatoCount < totalPeriodos) ||
            filasConcepto.some((f) => f.es_parcial),
          nota: filasConcepto.find((f) => f.nota)?.nota ?? null,
          fuente: filasConcepto.find((f) => f.fuente)?.fuente ?? null,
        });
      }

      setPorConcepto(agregado);
      setLoading(false);
    })();

    return () => {
      activo = false;
    };
  }, [periodoIdsKey]);

  return { porConcepto, filas, loading };
}
