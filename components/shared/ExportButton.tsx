"use client";

import { Download } from "lucide-react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { usePeriodo } from "@/hooks/usePeriodo";
import { useControlData } from "@/hooks/useControlData";
import { exportarControlExcel, exportarDatosExcel } from "@/lib/utils/exportExcel";

export function ExportButton() {
  const pathname = usePathname();
  const { opcion, periodoIds } = usePeriodo();
  const { rows, loading } = useControlData(periodoIds);

  const enControl = pathname.includes("/control");
  const enDatos = pathname.includes("/datos");
  const disponible = enControl || enDatos;

  function handleExport() {
    if (!opcion) return;
    if (enControl) exportarControlExcel(rows, opcion.label);
    if (enDatos) exportarDatosExcel(rows, opcion.label);
  }

  return (
    <Button
      onClick={handleExport}
      disabled={loading || !disponible}
      className="gap-2 bg-viola-accent text-white hover:bg-viola-red"
      title={disponible ? "Exportar Excel" : "Disponible en Control y Datos"}
    >
      <Download size={16} />
      Exportar Excel
    </Button>
  );
}
