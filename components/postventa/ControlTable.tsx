"use client";

import { Fragment } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Semaforo } from "@/components/shared/Semaforo";
import { SinDato } from "@/components/shared/SinDato";
import { Parcial } from "@/components/shared/Parcial";
import { formatValorConceptual } from "@/lib/utils/formatters";
import { CATEGORIAS_ORDEN, type ControlRow } from "@/lib/types";
import { cn } from "@/lib/utils";

function esFilaTotal(row: ControlRow) {
  return row.concepto.es_total || row.concepto.categoria === "RESULTADOS";
}

function ordenColumna(v: number | null) {
  if (v === null) return "text-neutral-400";
  return v >= 0 ? "text-neutral-900" : "text-semaforo-rojo-txt";
}

export function ControlTable({ rows, loading }: { rows: ControlRow[]; loading: boolean }) {
  if (loading) {
    return (
      <div className="flex flex-col gap-2">
        {Array.from({ length: 12 }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-full" />
        ))}
      </div>
    );
  }

  const categorias = CATEGORIAS_ORDEN.filter((cat) => rows.some((r) => r.concepto.categoria === cat));

  const filasOrdenadas = categorias.flatMap((categoria) =>
    rows.filter((r) => r.concepto.categoria === categoria)
  );
  const indicePorConcepto = new Map(filasOrdenadas.map((row, i) => [row.concepto.id, i + 1]));

  return (
    <div className="max-h-[calc(100vh-320px)] overflow-y-auto rounded-lg border border-neutral-200">
      <Table>
        <TableHeader>
          <TableRow className="sticky top-0 z-10 border-none bg-white shadow-sm">
            <TableHead className="min-w-56">CONCEPTO</TableHead>
            <TableHead className="text-right">PRESUPUESTO</TableHead>
            <TableHead className="text-right">REAL</TableHead>
            <TableHead className="text-right">VAR $</TableHead>
            <TableHead className="text-right">VAR %</TableHead>
            <TableHead className="text-center">SEM.</TableHead>
            <TableHead className="min-w-48">NOTAS</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {categorias.map((categoria) => {
            const filasCategoria = rows.filter((r) => r.concepto.categoria === categoria);
            return (
              <Fragment key={categoria}>
                <TableRow className="h-9 border-none bg-viola-red hover:bg-viola-red">
                  <TableCell colSpan={7} className="font-bold text-white">
                    {categoria}
                  </TableCell>
                </TableRow>
                {filasCategoria.map((row) => {
                  const esTotal = esFilaTotal(row);
                  const esSubtotal = row.concepto.es_subtotal;
                  const filaIndex = indicePorConcepto.get(row.concepto.id) ?? 0;

                  return (
                    <TableRow
                      key={row.concepto.id}
                      className={cn(
                        "h-9 border-none",
                        esTotal
                          ? "bg-viola-burg font-bold text-white hover:bg-viola-burg"
                          : esSubtotal
                            ? "bg-viola-light font-semibold hover:bg-viola-light"
                            : filaIndex % 2 === 0
                              ? "bg-viola-light hover:bg-viola-light"
                              : "bg-white hover:bg-neutral-50"
                      )}
                    >
                      <TableCell
                        className={cn(
                          "whitespace-normal",
                          !esTotal && row.concepto.subcategoria && "pl-6 text-neutral-600"
                        )}
                      >
                        {row.concepto.nombre}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatValorConceptual(row.presupuesto, row.concepto.unidad)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        <div className="flex items-center justify-end gap-1">
                          {row.es_sin_dato ? (
                            <SinDato />
                          ) : (
                            <>
                              {formatValorConceptual(row.real, row.concepto.unidad)}
                              {row.es_parcial && <Parcial />}
                            </>
                          )}
                        </div>
                      </TableCell>
                      <TableCell
                        className={cn(
                          "text-right tabular-nums",
                          !esTotal && ordenColumna(row.variacion_nominal)
                        )}
                      >
                        {row.es_sin_dato || row.variacion_nominal === null
                          ? "—"
                          : formatValorConceptual(row.variacion_nominal, row.concepto.unidad)}
                      </TableCell>
                      <TableCell
                        className={cn(
                          "text-right tabular-nums",
                          !esTotal && ordenColumna(row.variacion_pct)
                        )}
                      >
                        {row.variacion_pct !== null
                          ? `${row.variacion_pct >= 0 ? "+" : ""}${(row.variacion_pct * 100).toFixed(1)}%`
                          : "—"}
                      </TableCell>
                      <TableCell className="text-center">
                        <Semaforo color={row.semaforo} />
                      </TableCell>
                      <TableCell className={cn("whitespace-normal text-xs", esTotal ? "text-neutral-200" : "text-neutral-500")}>
                        {row.alerta && (
                          <p className="font-semibold text-semaforo-rojo-txt">
                            ⚠ ALERTA &gt;10%
                          </p>
                        )}
                        {row.nota && <p className="italic">{row.nota}</p>}
                      </TableCell>
                    </TableRow>
                  );
                })}
                <TableRow className="h-1 border-none bg-neutral-200 hover:bg-neutral-200">
                  <TableCell colSpan={7} className="p-0" />
                </TableRow>
              </Fragment>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
