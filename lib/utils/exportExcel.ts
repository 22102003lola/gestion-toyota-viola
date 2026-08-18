import * as XLSX from "xlsx";
import type { ControlRow } from "@/lib/types";
import { SEMAFORO_EMOJI } from "@/lib/utils/semaforo";

function nombreArchivo(prefijo: string, periodoLabel: string) {
  const fecha = new Date().toISOString().slice(0, 10);
  const periodoSlug = periodoLabel.replace(/[^a-zA-Z0-9]+/g, "_");
  return `${prefijo}_${periodoSlug}_${fecha}.xlsx`;
}

function controlRowsToAOA(rows: ControlRow[]) {
  const header = ["CONCEPTO", "CATEGORIA", "PRESUPUESTO", "REAL", "VAR $", "VAR %", "SEMAFORO", "NOTAS"];
  const body = rows.map((row) => [
    row.concepto.nombre,
    row.concepto.categoria,
    row.presupuesto,
    row.es_sin_dato ? "SIN DATO" : row.real,
    row.es_sin_dato ? null : row.variacion_nominal,
    row.es_sin_dato || row.variacion_pct === null ? null : row.variacion_pct,
    row.semaforo ? SEMAFORO_EMOJI[row.semaforo] : "",
    [row.alerta ? "ALERTA >10%" : null, row.nota].filter(Boolean).join(" — "),
  ]);
  return [header, ...body];
}

export function exportarControlExcel(rows: ControlRow[], periodoLabel: string) {
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(controlRowsToAOA(rows));
  ws["!cols"] = [
    { wch: 34 },
    { wch: 20 },
    { wch: 16 },
    { wch: 16 },
    { wch: 14 },
    { wch: 10 },
    { wch: 10 },
    { wch: 36 },
  ];
  XLSX.utils.book_append_sheet(wb, ws, "Control");
  XLSX.writeFile(wb, nombreArchivo("Control_Postventa", periodoLabel));
}

export function exportarDatosExcel(rows: ControlRow[], periodoLabel: string) {
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(controlRowsToAOA(rows));
  ws["!cols"] = [
    { wch: 34 },
    { wch: 20 },
    { wch: 16 },
    { wch: 16 },
    { wch: 14 },
    { wch: 10 },
    { wch: 10 },
    { wch: 36 },
  ];
  XLSX.utils.book_append_sheet(wb, ws, "Datos");
  XLSX.writeFile(wb, nombreArchivo("Datos_Postventa", periodoLabel));
}

export interface FilaPresupuestoAnual {
  concepto: string;
  categoria: string;
  unidad: string;
  valoresPorMes: (number | null)[];
  total: number | null;
}

export function exportarPresupuestoExcel(
  filas: FilaPresupuestoAnual[],
  mesesLabels: string[]
) {
  const header = ["CONCEPTO", "CATEGORIA", ...mesesLabels, "TOTAL"];
  const body = filas.map((f) => [f.concepto, f.categoria, ...f.valoresPorMes, f.total]);
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet([header, ...body]);
  ws["!cols"] = [
    { wch: 34 },
    { wch: 20 },
    ...mesesLabels.map(() => ({ wch: 14 })),
    { wch: 16 },
  ];
  XLSX.utils.book_append_sheet(wb, ws, "Presupuesto");
  XLSX.writeFile(wb, nombreArchivo("Presupuesto_Anual_Postventa", "2026_2027"));
}
