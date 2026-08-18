import { NextResponse } from "next/server";
import { getPerfilActual } from "@/lib/supabase/admin";

export async function GET() {
  const actual = await getPerfilActual();
  if (!actual) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }
  return NextResponse.json({ userId: actual.userId, email: actual.email, perfil: actual.perfil });
}
