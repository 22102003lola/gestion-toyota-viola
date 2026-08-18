import { NextResponse } from "next/server";
import { requireAdmin, createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "No autorizado" }, { status: 403 });

  const client = createAdminClient();
  const { data, error } = await client.from("usuarios").select("*").order("created_at");

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ usuarios: data });
}

export async function PATCH(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "No autorizado" }, { status: 403 });

  const { id, rol, activo } = await request.json();
  if (!id) return NextResponse.json({ error: "Falta id" }, { status: 400 });

  const patch: { rol?: string; activo?: boolean } = {};
  if (rol !== undefined) patch.rol = rol;
  if (activo !== undefined) patch.activo = activo;

  const client = createAdminClient();
  const { error } = await client.from("usuarios").update(patch).eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
