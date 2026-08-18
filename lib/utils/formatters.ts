export function formatARS(value: number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatUnidades(value: number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  return new Intl.NumberFormat("es-AR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatPct(value: number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  return `${(value * 100).toFixed(1)}%`;
}

export function formatARSCompacto(value: number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);
  if (abs >= 1_000_000_000) {
    return `${sign}$ ${(abs / 1_000_000_000).toFixed(1)} B`;
  }
  if (abs >= 1_000_000) {
    return `${sign}$ ${(abs / 1_000_000).toFixed(1)} M`;
  }
  return formatARS(value);
}

export function formatValorConceptual(
  value: number | null | undefined,
  unidad: string
): string {
  if (unidad === "pesos") return formatARS(value);
  if (unidad === "porcentaje") return formatPct(value);
  return formatUnidades(value);
}
