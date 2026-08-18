import type { Periodo } from "@/lib/types";

export type TipoPeriodo = "mes" | "trimestre" | "cuatrimestre" | "semestre" | "anual";

export interface OpcionPeriodo {
  tipo: TipoPeriodo;
  clave: string;
  label: string;
  ordenes: number[];
}

export const ORDENES_PRESUPUESTO = Array.from({ length: 12 }, (_, i) => i + 3); // 3..14

export const TRIMESTRES: Record<string, number[]> = {
  "Q1 (Mar-May)": [3, 4, 5],
  "Q2 (Jun-Ago)": [6, 7, 8],
  "Q3 (Sep-Nov)": [9, 10, 11],
  "Q4 (Dic-Feb)": [12, 13, 14],
};

export const CUATRIMESTRES: Record<string, number[]> = {
  "C1 (Mar-Jun)": [3, 4, 5, 6],
  "C2 (Jul-Oct)": [7, 8, 9, 10],
  "C3 (Nov-Feb)": [11, 12, 13, 14],
};

export const SEMESTRES: Record<string, number[]> = {
  "S1 (Mar-Ago)": [3, 4, 5, 6, 7, 8],
  "S2 (Sep-Feb)": [9, 10, 11, 12, 13, 14],
};

export function construirOpciones(periodos: Periodo[]): OpcionPeriodo[] {
  const porOrden = new Map(periodos.map((p) => [p.orden, p]));
  const opciones: OpcionPeriodo[] = [];

  for (const orden of ORDENES_PRESUPUESTO) {
    const p = porOrden.get(orden);
    if (p) {
      opciones.push({ tipo: "mes", clave: `mes-${orden}`, label: p.nombre_mes, ordenes: [orden] });
    }
  }
  for (const [label, ordenes] of Object.entries(TRIMESTRES)) {
    opciones.push({ tipo: "trimestre", clave: `tri-${label}`, label, ordenes });
  }
  for (const [label, ordenes] of Object.entries(CUATRIMESTRES)) {
    opciones.push({ tipo: "cuatrimestre", clave: `cuatri-${label}`, label, ordenes });
  }
  for (const [label, ordenes] of Object.entries(SEMESTRES)) {
    opciones.push({ tipo: "semestre", clave: `sem-${label}`, label, ordenes });
  }
  opciones.push({
    tipo: "anual",
    clave: "anual",
    label: "Año completo (Mar 2026 - Feb 2027)",
    ordenes: ORDENES_PRESUPUESTO,
  });

  return opciones;
}

export function ordenesToPeriodoIds(periodos: Periodo[], ordenes: number[]): number[] {
  const porOrden = new Map(periodos.map((p) => [p.orden, p.id]));
  return ordenes.map((o) => porOrden.get(o)).filter((id): id is number => id !== undefined);
}

export function labelPeriodo(opcion: OpcionPeriodo | null): string {
  if (!opcion) return "";
  return opcion.label;
}
