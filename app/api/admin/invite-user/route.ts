import { NextResponse } from "next/server";
import { requireAdmin, createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const solicitante = await requireAdmin();
  if (!solicitante) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const { email, nombre, apellido, rol } = await request.json();

  if (!email || !rol) {
    return NextResponse.json({ error: "Email y rol son requeridos" }, { status: 400 });
  }

  let admin;
  try {
    admin = createAdminClient();
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error de configuración" },
      { status: 500 }
    );
  }

  const { data: invitado, error: inviteError } = await admin.auth.admin.inviteUserByEmail(email);

  if (inviteError || !invitado.user) {
    return NextResponse.json(
      { error: inviteError?.message ?? "No se pudo invitar al usuario" },
      { status: 400 }
    );
  }

  const { error: perfilError } = await admin.from("usuarios").insert({
    id: invitado.user.id,
    email,
    nombre: nombre || null,
    apellido: apellido || null,
    rol,
    activo: true,
  });

  if (perfilError) {
    return NextResponse.json({ error: perfilError.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
