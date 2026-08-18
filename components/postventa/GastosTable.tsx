"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SinDato } from "@/components/shared/SinDato";
import { formatARS, formatARSCompacto } from "@/lib/utils/formatters";
import type { ControlRow } from "@/lib/types";

export function GastosTable({ rows }: { rows: ControlRow[] }) {
  const [abierto, setAbierto] = useState(true);

  const gastosFijos = useMemo(
    () => rows.filter((r) => r.concepto.categoria === "GASTOS FIJOS" && !r.concepto.es_total),
    [rows]
  );

  const top5 = useMemo(
    () =>
      [...gastosFijos]
        .filter((r) => !r.es_sin_dato && r.real !== null)
        .sort((a, b) => (b.real ?? 0) - (a.real ?? 0))
        .slice(0, 5)
        .map((r) => ({ nombre: r.concepto.nombre, valor: r.real ?? 0 }))
        .reverse(),
    [gastosFijos]
  );

  return (
    <div className="rounded-lg border border-neutral-200 bg-white">
      <button
        onClick={() => setAbierto((a) => !a)}
        className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-semibold text-viola-burg"
      >
        {abierto ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        Gastos Fijos
      </button>

      {abierto && (
        <div className="grid grid-cols-1 gap-4 border-t border-neutral-100 p-4 lg:grid-cols-2">
          <div className="max-h-80 overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Concepto</TableHead>
                  <TableHead className="text-right">Real</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {gastosFijos.map((r) => (
                  <TableRow key={r.concepto.id}>
                    <TableCell className="whitespace-normal text-neutral-600">
                      {r.concepto.nombre}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {r.es_sin_dato ? <SinDato /> : formatARS(r.real)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase text-neutral-500">
              Top 5 gastos del mes
            </p>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={top5} layout="vertical" margin={{ left: 24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" horizontal={false} />
                <XAxis type="number" fontSize={11} tickFormatter={(v) => formatARSCompacto(v)} />
                <YAxis
                  type="category"
                  dataKey="nombre"
                  fontSize={11}
                  width={160}
                  tick={{ width: 150 }}
                />
                <Tooltip formatter={(v) => formatARS(Number(v))} />
                <Bar dataKey="valor" fill="#EC091D" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
