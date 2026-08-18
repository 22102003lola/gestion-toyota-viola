import type { SemaforoColor } from "@/lib/types";

export function calcularSemaforo(
  real: number | null,
  presupuesto: number | null,
  invertSign: boolean
): SemaforoColor | null {
  if (real === null || presupuesto === null || presupuesto === 0) return null;

  const variacionPct = (real - presupuesto) / Math.abs(presupuesto);
  const efectiva = invertSign ? -variacionPct : variacionPct;

  const abs = Math.abs(efectiva);
  if (abs < 0.05) return "verde";
  if (abs <= 0.1) return "amarillo";
  return "rojo";
}

export function calcularVariacion(
  real: number | null,
  presupuesto: number | null
): { nominal: number | null; pct: number | null } {
  if (real === null || presupuesto === null) {
    return { nominal: null, pct: null };
  }
  return {
    nominal: real - presupuesto,
    pct: presupuesto !== 0 ? (real - presupuesto) / Math.abs(presupuesto) : null,
  };
}

export const SEMAFORO_BG: Record<SemaforoColor, string> = {
  verde: "bg-semaforo-verde",
  amarillo: "bg-semaforo-amarillo",
  rojo: "bg-semaforo-rojo",
};

export const SEMAFORO_TXT: Record<SemaforoColor, string> = {
  verde: "text-semaforo-verde-txt",
  amarillo: "text-semaforo-amarillo-txt",
  rojo: "text-semaforo-rojo-txt",
};

export const SEMAFORO_EMOJI: Record<SemaforoColor, string> = {
  verde: "🟢",
  amarillo: "🟡",
  rojo: "🔴",
};
