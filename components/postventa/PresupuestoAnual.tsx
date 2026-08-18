"use client";

import { Fragment, useMemo, useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { usePresupuestoAnual } from "@/hooks/usePresupuestoAnual";
import { formatValorConceptual, formatARSCompacto } from "@/lib/utils/formatters";
import { exportarPresupuestoExcel } from "@/lib/utils/exportExcel";
import { cn } from "@/lib/utils";
import { CATEGORIAS_ORDEN } from "@/lib/types";

const FILTROS = [
  { value: "todos", label: "Todos" },
  { value: "INGRESOS", label: "Ingresos" },
  { value: "COSTOS DIRECTOS", label: "Costos" },
  { value: "gastos", label: "Gastos" },
  { value: "RESULTADOS", label: "Resultados" },
];

function categoriaCoincide(categoria: string, filtro: string) {
  if (filtro === "todos") return true;
  if (filtro === "gastos") {
    return ["GASTOS FIJOS", "GASTOS VARIABLES", "GASTOS ESTRATEGICOS"].includes(categoria);
  }
  return categoria === filtro;
}

export function PresupuestoAnual() {
  const { perfil } = useAuth();
  const isAdmin = perfil?.rol === "admin";
  const {
    periodosAnual,
    conceptos,
    matriz,
    ultimaActualizacion,
    loading,
    guardarCambios,
  } = usePresupuestoAnual();

  const [filtro, setFiltro] = useState("todos");
  const [editando, setEditando] = useState(false);
  const [borrador, setBorrador] = useState<Map<string, number>>(new Map());
  const [guardando, setGuardando] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState<string | null>(null);

  const conceptosFiltrados = useMemo(
    () => conceptos.filter((c) => categoriaCoincide(c.categoria, filtro)),
    [conceptos, filtro]
  );

  function claveCelda(conceptoId: number, periodoId: number) {
    return `${conceptoId}-${periodoId}`;
  }

  function valorCelda(conceptoId: number, periodoId: number): number | null {
    const clave = claveCelda(conceptoId, periodoId);
    if (borrador.has(clave)) return borrador.get(clave)!;
    return matriz.get(conceptoId)?.get(periodoId) ?? null;
  }

  function actualizarCelda(conceptoId: number, periodoId: number, valor: string) {
    const clave = claveCelda(conceptoId, periodoId);
    const numero = valor === "" ? NaN : Number(valor);
    setBorrador((prev) => {
      const copia = new Map(prev);
      if (Number.isNaN(numero)) {
        copia.delete(clave);
      } else {
        copia.set(clave, numero);
      }
      return copia;
    });
  }

  async function handleGuardar() {
    setGuardando(true);
    setErrorGuardado(null);
    const cambios = Array.from(borrador.entries()).map(([clave, valorNuevo]) => {
      const [conceptoIdStr, periodoIdStr] = clave.split("-");
      const conceptoId = Number(conceptoIdStr);
      const periodoId = Number(periodoIdStr);
      return {
        conceptoId,
        periodoId,
        valorAnterior: matriz.get(conceptoId)?.get(periodoId) ?? null,
        valorNuevo,
      };
    });
    try {
      await guardarCambios(cambios);
      setBorrador(new Map());
      setEditando(false);
    } catch (err) {
      setErrorGuardado(err instanceof Error ? err.message : "No se pudieron guardar los cambios");
    }
    setGuardando(false);
  }

  function handleCancelar() {
    setBorrador(new Map());
    setEditando(false);
  }

  function totalFila(conceptoId: number): number | null {
    const valores = periodosAnual
      .map((p) => valorCelda(conceptoId, p.id))
      .filter((v): v is number => v !== null);
    return valores.length > 0 ? valores.reduce((a, b) => a + b, 0) : null;
  }

  const datosEvolucion = useMemo(() => {
    const nombreIngresos = "TOTAL INGRESOS";
    const nombreBruto = "RESULTADO BRUTO";
    const nombreOperativo = "RESULTADO OPERATIVO";
    const cIngresos = conceptos.find((c) => c.nombre === nombreIngresos);
    const cBruto = conceptos.find((c) => c.nombre === nombreBruto);
    const cOperativo = conceptos.find((c) => c.nombre === nombreOperativo);

    return periodosAnual.map((p) => ({
      mes: p.nombre_mes.split(" ")[0].slice(0, 3),
      "Total Ingresos": cIngresos ? matriz.get(cIngresos.id)?.get(p.id) ?? null : null,
      "Resultado Bruto": cBruto ? matriz.get(cBruto.id)?.get(p.id) ?? null : null,
      "Resultado Operativo": cOperativo ? matriz.get(cOperativo.id)?.get(p.id) ?? null : null,
    }));
  }, [conceptos, periodosAnual, matriz]);

  function handleExportar() {
    const filas = conceptosFiltrados.map((c) => ({
      concepto: c.nombre,
      categoria: c.categoria,
      unidad: c.unidad,
      valoresPorMes: periodosAnual.map((p) => valorCelda(c.id, p.id)),
      total: totalFila(c.id),
    }));
    exportarPresupuestoExcel(filas, periodosAnual.map((p) => p.nombre_mes));
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-3">
        {Array.from({ length: 10 }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-viola-burg">Presupuesto Anual 2026-2027</h2>
          <Badge variant="outline" className="mt-1 text-xs text-neutral-500">
            Actualizado:{" "}
            {ultimaActualizacion
              ? new Date(ultimaActualizacion).toLocaleDateString("es-AR")
              : "—"}
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select value={filtro} onValueChange={(v) => setFiltro(v ?? "todos")}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FILTROS.map((f) => (
                <SelectItem key={f.value} value={f.value}>
                  {f.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button variant="outline" onClick={handleExportar}>
            Exportar Presupuesto
          </Button>

          {isAdmin && !editando && (
            <Button
              onClick={() => setEditando(true)}
              className="bg-viola-accent text-white hover:bg-viola-red"
            >
              Editar Presupuesto
            </Button>
          )}
          {isAdmin && editando && (
            <>
              <Button variant="outline" onClick={handleCancelar} disabled={guardando}>
                Cancelar
              </Button>
              <Button
                onClick={handleGuardar}
                disabled={guardando || borrador.size === 0}
                className="bg-viola-accent text-white hover:bg-viola-red"
              >
                {guardando ? "Guardando..." : "Guardar cambios"}
              </Button>
            </>
          )}
        </div>
      </div>

      {errorGuardado && (
        <p className="text-sm font-medium text-semaforo-rojo-txt">{errorGuardado}</p>
      )}

      <div className="max-h-[60vh] overflow-auto rounded-lg border border-neutral-200">
        <Table>
          <TableHeader>
            <TableRow className="sticky top-0 z-20 border-none bg-white shadow-sm">
              <TableHead className="sticky left-0 z-30 min-w-56 bg-white">CONCEPTO</TableHead>
              {periodosAnual.map((p) => (
                <TableHead key={p.id} className="text-right">
                  {p.nombre_mes.split(" ")[0].slice(0, 3)}
                  {p.anio === 2027 ? " 27" : ""}
                </TableHead>
              ))}
              <TableHead className="text-right font-bold">TOTAL</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {CATEGORIAS_ORDEN.filter((cat) =>
              conceptosFiltrados.some((c) => c.categoria === cat)
            ).map((categoria) => (
              <Fragment key={categoria}>
                <TableRow className="h-9 border-none bg-viola-red hover:bg-viola-red">
                  <TableCell
                    colSpan={periodosAnual.length + 2}
                    className="sticky left-0 font-bold text-white"
                  >
                    {categoria}
                  </TableCell>
                </TableRow>
                {conceptosFiltrados
                  .filter((c) => c.categoria === categoria)
                  .map((concepto, idx) => {
                    const esTotal = concepto.es_total || concepto.categoria === "RESULTADOS";
                    return (
                      <TableRow
                        key={concepto.id}
                        className={cn(
                          "h-9 border-none",
                          esTotal
                            ? "bg-viola-burg font-bold text-white hover:bg-viola-burg"
                            : concepto.es_subtotal
                              ? "bg-viola-light font-semibold hover:bg-viola-light"
                              : idx % 2 === 0
                                ? "bg-viola-light hover:bg-viola-light"
                                : "bg-white hover:bg-neutral-50"
                        )}
                      >
                        <TableCell
                          className={cn(
                            "sticky left-0 whitespace-normal",
                            esTotal
                              ? "bg-viola-burg"
                              : concepto.es_subtotal
                                ? "bg-viola-light"
                                : idx % 2 === 0
                                  ? "bg-viola-light"
                                  : "bg-white"
                          )}
                        >
                          {concepto.nombre}
                        </TableCell>
                        {periodosAnual.map((p) => {
                          const valor = valorCelda(concepto.id, p.id);
                          return (
                            <TableCell key={p.id} className="text-right tabular-nums">
                              {editando ? (
                                <Input
                                  type="number"
                                  value={valor ?? ""}
                                  onChange={(e) =>
                                    actualizarCelda(concepto.id, p.id, e.target.value)
                                  }
                                  className={cn(
                                    "h-7 w-24 text-right",
                                    esTotal && "bg-white/90 text-neutral-900"
                                  )}
                                />
                              ) : (
                                formatValorConceptual(valor, concepto.unidad)
                              )}
                            </TableCell>
                          );
                        })}
                        <TableCell className="text-right font-semibold tabular-nums">
                          {concepto.unidad === "porcentaje"
                            ? "—"
                            : formatValorConceptual(totalFila(concepto.id), concepto.unidad)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
              </Fragment>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="rounded-lg border border-neutral-200 bg-white p-4">
        <h3 className="mb-3 text-sm font-semibold text-neutral-600">
          Evolución mensual — KPIs presupuestados
        </h3>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={datosEvolucion}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" />
            <XAxis dataKey="mes" fontSize={12} />
            <YAxis
              fontSize={12}
              tickFormatter={(v) => formatARSCompacto(v)}
              width={70}
            />
            <Tooltip formatter={(v) => formatARSCompacto(Number(v))} />
            <Legend />
            <Line type="monotone" dataKey="Total Ingresos" stroke="#EC091D" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="Resultado Bruto" stroke="#8B1A1A" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="Resultado Operativo" stroke="#2D0A0A" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
