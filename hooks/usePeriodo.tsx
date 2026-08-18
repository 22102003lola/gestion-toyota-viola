"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { createClient } from "@/lib/supabase/client";
import { construirOpciones, ordenesToPeriodoIds, type OpcionPeriodo } from "@/lib/utils/periodos";
import type { Periodo } from "@/lib/types";

interface PeriodoContextValue {
  periodos: Periodo[];
  opciones: OpcionPeriodo[];
  opcion: OpcionPeriodo | null;
  setOpcion: (opcion: OpcionPeriodo) => void;
  periodoIds: number[];
  loading: boolean;
}

const PeriodoContext = createContext<PeriodoContextValue | null>(null);

const NOMBRES_MES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

function defaultOpcion(opciones: OpcionPeriodo[]): OpcionPeriodo | null {
  if (opciones.length === 0) return null;

  const hoy = new Date();
  const nombreMesActual = NOMBRES_MES[hoy.getMonth()];
  const anioActual = hoy.getFullYear();

  const meses = opciones.filter((o) => o.tipo === "mes");
  const actual = meses.find((o) => {
    const label = o.label.toLowerCase();
    return label.includes(nombreMesActual) && label.includes(String(anioActual));
  });

  return actual ?? meses[0] ?? opciones[0];
}

export function PeriodoProvider({ children }: { children: ReactNode }) {
  const [periodos, setPeriodos] = useState<Periodo[]>([]);
  const [opcion, setOpcion] = useState<OpcionPeriodo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("periodos")
      .select("*")
      .order("orden")
      .then(({ data }) => {
        const lista = (data ?? []) as Periodo[];
        setPeriodos(lista);
        const opciones = construirOpciones(lista);
        setOpcion((prev) => prev ?? defaultOpcion(opciones));
        setLoading(false);
      });
  }, []);

  const opciones = useMemo(() => construirOpciones(periodos), [periodos]);
  const periodoIds = useMemo(
    () => (opcion ? ordenesToPeriodoIds(periodos, opcion.ordenes) : []),
    [periodos, opcion]
  );

  return (
    <PeriodoContext.Provider
      value={{ periodos, opciones, opcion, setOpcion, periodoIds, loading }}
    >
      {children}
    </PeriodoContext.Provider>
  );
}

export function usePeriodo() {
  const ctx = useContext(PeriodoContext);
  if (!ctx) throw new Error("usePeriodo must be used within PeriodoProvider");
  return ctx;
}
