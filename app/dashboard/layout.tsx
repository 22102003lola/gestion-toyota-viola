import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PeriodoProvider } from "@/hooks/usePeriodo";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  return (
    <PeriodoProvider>
      <div className="flex h-screen w-full overflow-hidden">
        <Sidebar />
        <div className="flex flex-1 flex-col overflow-hidden">
          <Header />
          <main className="flex-1 overflow-y-auto bg-neutral-50 p-6">
            {children}
          </main>
        </div>
      </div>
    </PeriodoProvider>
  );
}
