"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Wrench,
  Car,
  PiggyBank,
  RefreshCw,
  Star,
  Key,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Settings,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

const MODULOS = [
  { icon: Wrench, label: "Postventa", href: "/dashboard/postventa", disabled: false },
  { icon: Car, label: "Convencional", href: "#", disabled: true },
  { icon: PiggyBank, label: "Plan de Ahorro", href: "#", disabled: true },
  { icon: RefreshCw, label: "Usados", href: "#", disabled: true },
  { icon: Star, label: "Ventas Especiales", href: "#", disabled: true },
  { icon: Key, label: "Kinto", href: "#", disabled: true },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { perfil, isAdmin, signOut } = useAuth();

  const iniciales = perfil?.nombre
    ? perfil.nombre.charAt(0).toUpperCase()
    : (perfil?.email ?? "?").charAt(0).toUpperCase();

  async function handleLogout() {
    await signOut();
    router.push("/login");
  }

  return (
    <aside
      className={cn(
        "flex h-screen flex-col bg-viola-burg text-white transition-all duration-200",
        collapsed ? "w-16" : "w-60"
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3 py-4">
        {!collapsed && (
          <div className="flex flex-col leading-tight">
            <span className="text-sm font-bold">GTV</span>
            <span className="text-[11px] text-neutral-300">
              Gestión Toyota Viola
            </span>
          </div>
        )}
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="rounded p-1 text-neutral-300 hover:bg-white/10 hover:text-white"
          aria-label="Colapsar menú"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-2">
        {MODULOS.map((mod) => {
          const activo = !mod.disabled && pathname.startsWith(mod.href);
          const Icon = mod.icon;

          if (mod.disabled) {
            return (
              <div
                key={mod.label}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-neutral-400",
                  collapsed && "justify-center px-0"
                )}
              >
                <Icon size={18} />
                {!collapsed && (
                  <span className="flex flex-1 items-center justify-between gap-2">
                    {mod.label}
                    <Badge
                      variant="outline"
                      className="border-white/10 text-[9px] text-neutral-400"
                    >
                      Próximamente
                    </Badge>
                  </span>
                )}
              </div>
            );
          }

          return (
            <Link
              key={mod.label}
              href={mod.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                activo ? "bg-viola-red text-white" : "text-neutral-200 hover:bg-viola-red/50",
                collapsed && "justify-center px-0"
              )}
            >
              <Icon size={18} />
              {!collapsed && <span>{mod.label}</span>}
            </Link>
          );
        })}

        {isAdmin && (
          <Link
            href="/admin"
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
              pathname.startsWith("/admin")
                ? "bg-viola-red text-white"
                : "text-neutral-200 hover:bg-viola-red/50",
              collapsed && "justify-center px-0"
            )}
          >
            <Settings size={18} />
            {!collapsed && <span>Administración</span>}
          </Link>
        )}
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className={cn("flex items-center gap-2", collapsed && "justify-center")}>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-viola-accent text-sm font-semibold">
            {iniciales}
          </div>
          {!collapsed && (
            <div className="flex flex-1 flex-col overflow-hidden leading-tight">
              <span className="truncate text-sm">
                {perfil?.nombre ?? perfil?.email ?? "Usuario"}
              </span>
              <span className="truncate text-[11px] text-neutral-400 capitalize">
                {perfil?.rol ?? "—"}
              </span>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="rounded p-1.5 text-neutral-300 hover:bg-white/10 hover:text-white"
            aria-label="Cerrar sesión"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}
