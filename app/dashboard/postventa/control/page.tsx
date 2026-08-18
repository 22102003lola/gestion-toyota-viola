"use client";

import { usePeriodo } from "@/hooks/usePeriodo";
import { useControlData } from "@/hooks/useControlData";
import { KpiCards } from "@/components/postventa/KpiCards";
import { ControlTable } from "@/components/postventa/ControlTable";

export default function ControlPage() {
  const { periodoIds } = usePeriodo();
  const { rows, loading } = useControlData(periodoIds);

  return (
    <div className="flex flex-col gap-6">
      <KpiCards rows={rows} loading={loading} />
      <ControlTable rows={rows} loading={loading} />
    </div>
  );
}
