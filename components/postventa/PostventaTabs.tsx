"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/dashboard/postventa/control", label: "Control Presupuestario" },
  { href: "/dashboard/postventa/datos", label: "Datos Reales del Mes" },
  { href: "/dashboard/postventa/presupuesto", label: "Presupuesto Anual" },
];

export function PostventaTabs() {
  const pathname = usePathname();

  return (
    <div className="mb-4 flex gap-6 border-b border-neutral-200">
      {TABS.map((tab) => {
        const activo = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "-mb-px border-b-2 px-1 pb-3 text-sm font-medium transition-colors",
              activo
                ? "border-viola-accent text-viola-burg"
                : "border-transparent text-neutral-500 hover:text-viola-burg"
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
