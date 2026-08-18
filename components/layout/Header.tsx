"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { PeriodoSelector } from "@/components/layout/PeriodoSelector";
import { ExportButton } from "@/components/shared/ExportButton";
import { usePeriodo } from "@/hooks/usePeriodo";
import { createClient } from "@/lib/supabase/client";

const TAB_LABELS: Record<string, string> = {
  control: "Control Presupuestario",
  datos: "Datos Reales del Mes",
  presupuesto: "Presupuesto Anual",
};

function breadcrumbTab(pathname: string): string | null {
  const segmento = pathname.split("/").pop() ?? "";
  return TAB_LABELS[segmento] ?? null;
}

export function Header() {
  const pathname = usePathname();
  const { periodoIds } = usePeriodo();
  const [ultimaActualizacion, setUltimaActualizacion] = useState<string | null>(null);
  const tab = breadcrumbTab(pathname);

  useEffect(() => {
    if (periodoIds.length === 0) return;
    const supabase = createClient();
    supabase
      .from("real_datos")
      .select("updated_at")
      .in("periodo_id", periodoIds)
      .order("updated_at", { ascending: false })
      .limit(1)
      .then(({ data }) => {
        setUltimaActualizacion(data?.[0]?.updated_at ?? null);
      });
  }, [periodoIds]);

  return (
    <header className="flex flex-col gap-3 border-b border-neutral-200 bg-white px-6 py-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:gap-6">
        <p className="text-sm text-neutral-500">
          Gestión Toyota Viola{" "}
          <span className="mx-1 text-neutral-300">/</span> Postventa
          {tab && (
            <>
              <span className="mx-1 text-neutral-300">/</span>
              <span className="text-neutral-700">{tab}</span>
            </>
          )}
        </p>
        <PeriodoSelector />
      </div>

      <div className="flex items-center gap-4">
        <span className="text-xs text-neutral-400">
          Última actualización:{" "}
          {ultimaActualizacion
            ? new Date(ultimaActualizacion).toLocaleString("es-AR", {
                dateStyle: "short",
                timeStyle: "short",
              })
            : "—"}
        </span>
        <ExportButton />
      </div>
    </header>
  );
}
