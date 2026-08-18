"use client";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { usePeriodo } from "@/hooks/usePeriodo";
import type { TipoPeriodo } from "@/lib/utils/periodos";

const GRUPOS: { tipo: TipoPeriodo; label: string }[] = [
  { tipo: "mes", label: "Mes" },
  { tipo: "trimestre", label: "Trimestre" },
  { tipo: "cuatrimestre", label: "Cuatrimestre" },
  { tipo: "semestre", label: "Semestre" },
  { tipo: "anual", label: "Año completo" },
];

export function PeriodoSelector() {
  const { opciones, opcion, setOpcion, loading } = usePeriodo();

  if (loading || !opcion) {
    return (
      <div className="h-8 w-48 animate-pulse rounded-lg bg-neutral-100" />
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Select
        value={opcion.clave}
        onValueChange={(clave) => {
          const encontrada = opciones.find((o) => o.clave === clave);
          if (encontrada) setOpcion(encontrada);
        }}
      >
        <SelectTrigger className="min-w-56">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {GRUPOS.map((grupo) => {
            const items = opciones.filter((o) => o.tipo === grupo.tipo);
            if (items.length === 0) return null;
            return (
              <SelectGroup key={grupo.tipo}>
                <SelectLabel>{grupo.label}</SelectLabel>
                {items.map((item) => (
                  <SelectItem key={item.clave} value={item.clave}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            );
          })}
        </SelectContent>
      </Select>
      <Badge className="bg-viola-light text-viola-burg">{opcion.label}</Badge>
    </div>
  );
}
