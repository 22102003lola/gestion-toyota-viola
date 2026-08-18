"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Presupuesto } from "@/lib/types";

export interface PresupuestoAgregado {
  valor: number | null;
}

export function usePresupuesto(periodoIds: number[]) {
  const [porConcepto, setPorConcepto] = useState<Map<number, PresupuestoAgregado>>(new Map());
  const [filas, setFilas] = useState<Presupuesto[]>([]);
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
      const { data } = await supabase.from("presupuesto").select("*").in("periodo_id", ids);
      if (!activo) return;

      const rows = (data ?? []) as Presupuesto[];
      setFilas(rows);

      const agregado = new Map<number, PresupuestoAgregado>();
      for (const row of rows) {
        const actual = agregado.get(row.concepto_id) ?? { valor: null };
        if (row.valor !== null) {
          actual.valor = (actual.valor ?? 0) + row.valor;
        }
        agregado.set(row.concepto_id, actual);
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
