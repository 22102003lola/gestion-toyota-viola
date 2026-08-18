"use client";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Semaforo } from "@/components/shared/Semaforo";
import { SinDato } from "@/components/shared/SinDato";
import { formatARS, formatUnidades, formatPct } from "@/lib/utils/formatters";
import { calcularSemaforo, calcularVariacion } from "@/lib/utils/semaforo";
import type { ControlRow } from "@/lib/types";

const CANALES = [
  { label: "Servicios", cpus: "CPUS Servicios", ingreso: "Ing. Servicios" },
  { label: "Reparaciones", cpus: "CPUS Reparaciones", ingreso: "Ing. Reparaciones" },
  { label: "Trab. Terceros", cpus: "CPUS Trabajos de Terceros", ingreso: "Ing. Trabajos de Terceros" },
];

export function DesgloseTallerTable({ rows }: { rows: ControlRow[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Canal</TableHead>
          <TableHead className="text-right">CPUS</TableHead>
          <TableHead className="text-right">Ingreso</TableHead>
          <TableHead className="text-right">Precio Promedio</TableHead>
          <TableHead className="text-right">vs Ppto %</TableHead>
          <TableHead className="text-center">Sem.</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {CANALES.map((canal) => {
          const cpusRow = rows.find((r) => r.concepto.nombre === canal.cpus);
          const ingresoRow = rows.find((r) => r.concepto.nombre === canal.ingreso);
          const sinDato = !ingresoRow || ingresoRow.es_sin_dato;
          const precioPromedio =
            !sinDato && ingresoRow?.real && cpusRow?.real
              ? ingresoRow.real / cpusRow.real
              : null;
          const { pct } = calcularVariacion(ingresoRow?.real ?? null, ingresoRow?.presupuesto ?? null);
          const semaforo = calcularSemaforo(
            ingresoRow?.real ?? null,
            ingresoRow?.presupuesto ?? null,
            false
          );

          return (
            <TableRow key={canal.label}>
              <TableCell className="font-medium">{canal.label}</TableCell>
              <TableCell className="text-right tabular-nums">
                {formatUnidades(cpusRow?.real ?? null)}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {sinDato ? <SinDato /> : formatARS(ingresoRow?.real ?? null)}
              </TableCell>
              <TableCell className="text-right tabular-nums">{formatARS(precioPromedio)}</TableCell>
              <TableCell className="text-right tabular-nums">
                {pct !== null ? `${pct >= 0 ? "+" : ""}${formatPct(pct)}` : "—"}
              </TableCell>
              <TableCell className="text-center">
                <Semaforo color={sinDato ? null : semaforo} />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
