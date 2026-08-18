import { redirect } from "next/navigation";
import { getPerfilActual } from "@/lib/supabase/admin";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export default async function AdminPage() {
  const actual = await getPerfilActual();

  if (!actual) redirect("/login");
  if (actual.perfil?.rol !== "admin") redirect("/dashboard/postventa");

  return <AdminDashboard />;
}
