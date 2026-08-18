import { NextResponse } from "next/server";
import { requireAdmin, createAdminClient } from "@/lib/supabase/admin";

interface CambioPresupuesto {
  periodoId: number;
  conceptoId: number;
  valorAnterior: number | null;
  valorNuevo: number;
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "No autorizado" }, { status: 403 });

  const { cambios } = (await request.json()) as { cambios: CambioPresupuesto[] };
  if (!Array.isArray(cambios) || cambios.length === 0) {
    return NextResponse.json({ error: "Sin cambios" }, { status: 400 });
  }

  const client = createAdminClient();

  for (const cambio of cambios) {
    const { error: upsertError } = await client.from("presupuesto").upsert(
      {
        periodo_id: cambio.periodoId,
        concepto_id: cambio.conceptoId,
        valor: cambio.valorNuevo,
        updated_by: admin.email,
      },
      { onConflict: "periodo_id,concepto_id" }
    );
    if (upsertError) {
      return NextResponse.json({ error: upsertError.message }, { status: 400 });
    }

    const { error: historialError } = await client.from("presupuesto_historial").insert({
      periodo_id: cambio.periodoId,
      concepto_id: cambio.conceptoId,
      valor_anterior: cambio.valorAnterior,
      valor_nuevo: cambio.valorNuevo,
      cambiado_por: admin.email,
    });
    if (historialError) {
      return NextResponse.json({ error: historialError.message }, { status: 400 });
    }
  }

  return NextResponse.json({ ok: true });
}
