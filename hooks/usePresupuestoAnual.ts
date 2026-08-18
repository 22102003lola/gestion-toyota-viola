"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ORDENES_PRESUPUESTO } from "@/lib/utils/periodos";
import type { ConceptoMaestro, Periodo, Presupuesto } from "@/lib/types";

export function usePresupuestoAnual() {
  const [periodosAnual, setPeriodosAnual] = useState<Periodo[]>([]);
  const [conceptos, setConceptos] = useState<ConceptoMaestro[]>([]);
  const [matriz, setMatriz] = useState<Map<number, Map<number, number | null>>>(new Map());
  const [ultimaActualizacion, setUltimaActualizacion] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const recargar = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();

    const [{ data: periodosData }, { data: conceptosData }] = await Promise.all([
      supabase.from("periodos").select("*").in("orden", ORDENES_PRESUPUESTO).order("orden"),
      supabase.from("conceptos_maestros").select("*").order("orden"),
    ]);

    const periodos = (periodosData ?? []) as Periodo[];
    const conceptosLista = (conceptosData ?? []) as ConceptoMaestro[];
    setPeriodosAnual(periodos);
    setConceptos(conceptosLista);

    const periodoIds = periodos.map((p) => p.id);
    if (periodoIds.length > 0) {
      const { data: presupuestoData } = await supabase
        .from("presupuesto")
        .select("*")
        .in("periodo_id", periodoIds);

      const filas = (presupuestoData ?? []) as Presupuesto[];
      const nuevaMatriz = new Map<number, Map<number, number | null>>();
      let maxUpdated: string | null = null;
      for (const fila of filas) {
        const fila_concepto = nuevaMatriz.get(fila.concepto_id) ?? new Map<number, number | null>();
        fila_concepto.set(fila.periodo_id, fila.valor);
        nuevaMatriz.set(fila.concepto_id, fila_concepto);
        if (!maxUpdated || fila.updated_at > maxUpdated) maxUpdated = fila.updated_at;
      }
      setMatriz(nuevaMatriz);
      setUltimaActualizacion(maxUpdated);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    let activo = true;
    (async () => {
      if (!activo) return;
      await recargar();
    })();
    return () => {
      activo = false;
    };
  }, [recargar]);

  async function guardarCambios(
    cambios: { periodoId: number; conceptoId: number; valorAnterior: number | null; valorNuevo: number }[]
  ) {
    // `presupuesto`/`presupuesto_historial` solo aceptan escritura vía
    // service_role (RLS), así que el guardado pasa por el servidor.
    const res = await fetch("/api/admin/presupuesto", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cambios }),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error ?? "No se pudieron guardar los cambios");
    }

    await recargar();
  }

  return { periodosAnual, conceptos, matriz, ultimaActualizacion, loading, guardarCambios, recargar };
}
