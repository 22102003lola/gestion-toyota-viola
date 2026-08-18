"use client";

import { Card } from "@/components/ui/card";
import { usePeriodo } from "@/hooks/usePeriodo";
import { useControlData } from "@/hooks/useControlData";
import { VolumenCards } from "@/components/postventa/VolumenCards";
import { IngresosChart } from "@/components/postventa/IngresosChart";
import { DonutIngresos } from "@/components/postventa/DonutIngresos";
import { DesgloseTallerTable } from "@/components/postventa/DesgloseTallerTable";
import { CostosChart } from "@/components/postventa/CostosChart";
import { GastosTable } from "@/components/postventa/GastosTable";
import { ResultadosChart } from "@/components/postventa/ResultadosChart";

function Seccion({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-bold uppercase tracking-wide text-viola-burg">{titulo}</h2>
      {children}
    </section>
  );
}

export default function DatosPage() {
  const { periodoIds } = usePeriodo();
  const { rows, loading } = useControlData(periodoIds);

  return (
    <div className="flex flex-col gap-8">
      <Seccion titulo="Volumen">
        <VolumenCards rows={rows} loading={loading} />
      </Seccion>

      <Seccion titulo="Ingresos">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
          <Card className="border-none bg-white p-4 shadow-sm lg:col-span-3">
            <IngresosChart rows={rows} loading={loading} />
          </Card>
          <Card className="border-none bg-white p-4 shadow-sm lg:col-span-2">
            <DonutIngresos rows={rows} loading={loading} />
          </Card>
        </div>
      </Seccion>

      <Seccion titulo="Desglose Taller">
        <Card className="border-none bg-white p-4 shadow-sm">
          {loading ? null : <DesgloseTallerTable rows={rows} />}
        </Card>
      </Seccion>

      <Seccion titulo="Costos y Márgenes">
        <CostosChart rows={rows} loading={loading} />
      </Seccion>

      <Seccion titulo="Gastos">
        {loading ? null : <GastosTable rows={rows} />}
      </Seccion>

      <Seccion titulo="Resultados">
        <Card className="border-none bg-white p-4 shadow-sm">
          <ResultadosChart rows={rows} periodoIds={periodoIds} loading={loading} />
        </Card>
      </Seccion>
    </div>
  );
}
