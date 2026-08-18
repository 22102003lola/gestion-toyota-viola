import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import type { Usuario } from "@/lib/types";

/**
 * Uses the service role key — only for trusted server code (Route Handlers).
 * Requires SUPABASE_SERVICE_ROLE_KEY to be set; not included by default since
 * it grants full database access and must be added manually in Supabase/Vercel.
 */
export function createAdminClient() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY no está configurada. Agregala en .env.local y en Vercel para habilitar la invitación de usuarios."
    );
  }

  return createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

/**
 * `usuarios` only grants SELECT/UPDATE to the service_role in RLS, so even a
 * logged-in user's own profile must be looked up through the admin client.
 */
export async function getPerfilActual(): Promise<{ userId: string; email: string; perfil: Usuario | null } | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const admin = createAdminClient();
  const { data: perfil } = await admin.from("usuarios").select("*").eq("id", user.id).maybeSingle();

  return { userId: user.id, email: user.email ?? "", perfil: perfil as Usuario | null };
}

export async function requireAdmin() {
  const actual = await getPerfilActual();
  if (!actual || actual.perfil?.rol !== "admin") return null;
  return actual;
}
