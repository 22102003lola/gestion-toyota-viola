import { NextResponse } from "next/server";
import { requireAdmin, createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "No autorizado" }, { status: 403 });

  const client = createAdminClient();
  const { data, error } = await client
    .from("presupuesto_historial")
    .select("id, cambiado_at, cambiado_por, valor_anterior, valor_nuevo, conceptos_maestros(nombre), periodos(nombre_mes)")
    .order("cambiado_at", { ascending: false })
    .limit(50);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ historial: data });
}
