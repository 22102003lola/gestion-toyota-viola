"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Periodo, Presupuesto, RealDato } from "@/lib/types";

export function useSeriesMensuales(periodoIds: number[]) {
  const [periodosOrdenados, setPeriodosOrdenados] = useState<Periodo[]>([]);
  const [presupuestoMap, setPresupuestoMap] = useState<Map<number, Map<number, number | null>>>(
    new Map()
  );
  const [realMap, setRealMap] = useState<Map<number, Map<number, number | null>>>(new Map());
  const [loading, setLoading] = useState(true);
  const periodoIdsKey = periodoIds.join(",");

  useEffect(() => {
    let activo = true;

    (async () => {
      if (periodoIdsKey.length === 0) {
        if (activo) {
          setPeriodosOrdenados([]);
          setPresupuestoMap(new Map());
          setRealMap(new Map());
          setLoading(false);
        }
        return;
      }

      if (activo) setLoading(true);
      const supabase = createClient();
      const ids = periodoIdsKey.split(",").map(Number);

      const [{ data: periodosData }, { data: presupuestoData }, { data: realData }] =
        await Promise.all([
          supabase.from("periodos").select("*").in("id", ids).order("orden"),
          supabase.from("presupuesto").select("*").in("periodo_id", ids),
          supabase.from("real_datos").select("*").in("periodo_id", ids),
        ]);
      if (!activo) return;

      setPeriodosOrdenados((periodosData ?? []) as Periodo[]);

      const nuevoPresupuesto = new Map<number, Map<number, number | null>>();
      for (const fila of (presupuestoData ?? []) as Presupuesto[]) {
        const m = nuevoPresupuesto.get(fila.concepto_id) ?? new Map();
        m.set(fila.periodo_id, fila.valor);
        nuevoPresupuesto.set(fila.concepto_id, m);
      }
      setPresupuestoMap(nuevoPresupuesto);

      const nuevoReal = new Map<number, Map<number, number | null>>();
      for (const fila of (realData ?? []) as RealDato[]) {
        const m = nuevoReal.get(fila.concepto_id) ?? new Map();
        m.set(fila.periodo_id, fila.es_sin_dato ? null : fila.valor);
        nuevoReal.set(fila.concepto_id, m);
      }
      setRealMap(nuevoReal);

      setLoading(false);
    })();

    return () => {
      activo = false;
    };
  }, [periodoIdsKey]);

  return { periodosOrdenados, presupuestoMap, realMap, loading };
}
