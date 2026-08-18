"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Rol, Usuario } from "@/lib/types";

interface HistorialFila {
  id: number;
  cambiado_at: string;
  cambiado_por: string | null;
  valor_anterior: number | null;
  valor_nuevo: number | null;
  conceptos_maestros: { nombre: string } | null;
  periodos: { nombre_mes: string } | null;
}

const ROLES: Rol[] = ["admin", "analista", "gerencia"];

function GestionUsuarios() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogAbierto, setDialogAbierto] = useState(false);
  const [form, setForm] = useState({ email: "", nombre: "", apellido: "", rol: "analista" as Rol });
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/usuarios");
    const body = res.ok ? await res.json() : { usuarios: [] };
    setUsuarios((body.usuarios ?? []) as Usuario[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    let activo = true;
    (async () => {
      if (!activo) return;
      await cargar();
    })();
    return () => {
      activo = false;
    };
  }, [cargar]);

  async function cambiarRol(usuario: Usuario, rol: Rol) {
    await fetch("/api/admin/usuarios", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: usuario.id, rol }),
    });
    cargar();
  }

  async function toggleActivo(usuario: Usuario) {
    await fetch("/api/admin/usuarios", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: usuario.id, activo: !usuario.activo }),
    });
    cargar();
  }

  async function invitar() {
    setEnviando(true);
    setError(null);
    const res = await fetch("/api/admin/invite-user", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const body = await res.json();
    setEnviando(false);

    if (!res.ok) {
      setError(body.error ?? "No se pudo invitar al usuario");
      return;
    }

    setDialogAbierto(false);
    setForm({ email: "", nombre: "", apellido: "", rol: "analista" });
    cargar();
  }

  return (
    <Card className="border-none bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-bold text-viola-burg">Gestión de Usuarios</h2>
        <Button
          onClick={() => setDialogAbierto(true)}
          className="bg-viola-accent text-white hover:bg-viola-red"
        >
          Invitar usuario
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Rol</TableHead>
            <TableHead>Estado</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {!loading &&
            usuarios.map((u) => (
              <TableRow key={u.id}>
                <TableCell>
                  {[u.nombre, u.apellido].filter(Boolean).join(" ") || "—"}
                </TableCell>
                <TableCell>{u.email}</TableCell>
                <TableCell>
                  <Select value={u.rol} onValueChange={(v) => v && cambiarRol(u, v as Rol)}>
                    <SelectTrigger size="sm" className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ROLES.map((r) => (
                        <SelectItem key={r} value={r}>
                          {r}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toggleActivo(u)}
                    className={u.activo ? "" : "text-neutral-400"}
                  >
                    {u.activo ? "Activo" : "Inactivo"}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
        </TableBody>
      </Table>

      <Dialog open={dialogAbierto} onOpenChange={setDialogAbierto}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invitar usuario</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="inv-email">Email</Label>
              <Input
                id="inv-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="inv-nombre">Nombre</Label>
              <Input
                id="inv-nombre"
                value={form.nombre}
                onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="inv-apellido">Apellido</Label>
              <Input
                id="inv-apellido"
                value={form.apellido}
                onChange={(e) => setForm((f) => ({ ...f, apellido: e.target.value }))}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Rol</Label>
              <Select
                value={form.rol}
                onValueChange={(v) => v && setForm((f) => ({ ...f, rol: v as Rol }))}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {error && <p className="text-sm text-semaforo-rojo-txt">{error}</p>}
          </div>
          <DialogFooter>
            <Button
              onClick={invitar}
              disabled={enviando || !form.email}
              className="bg-viola-accent text-white hover:bg-viola-red"
            >
              {enviando ? "Enviando..." : "Enviar invitación"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

function HistorialCambios() {
  const [filas, setFilas] = useState<HistorialFila[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/historial")
      .then((res) => (res.ok ? res.json() : { historial: [] }))
      .then((body) => {
        setFilas((body.historial ?? []) as unknown as HistorialFila[]);
        setLoading(false);
      });
  }, []);

  return (
    <Card className="border-none bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-base font-bold text-viola-burg">Historial de cambios</h2>
      <div className="max-h-96 overflow-y-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Concepto</TableHead>
              <TableHead>Período</TableHead>
              <TableHead className="text-right">Valor anterior</TableHead>
              <TableHead className="text-right">Valor nuevo</TableHead>
              <TableHead>Cambiado por</TableHead>
              <TableHead>Fecha</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!loading && filas.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-neutral-400">
                  Sin cambios registrados todavía
                </TableCell>
              </TableRow>
            )}
            {filas.map((f) => (
              <TableRow key={f.id}>
                <TableCell>{f.conceptos_maestros?.nombre ?? "—"}</TableCell>
                <TableCell>{f.periodos?.nombre_mes ?? "—"}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {f.valor_anterior ?? "—"}
                </TableCell>
                <TableCell className="text-right tabular-nums">{f.valor_nuevo ?? "—"}</TableCell>
                <TableCell>{f.cambiado_por ?? "—"}</TableCell>
                <TableCell>{new Date(f.cambiado_at).toLocaleString("es-AR")}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}

function SincronizacionMCP() {
  const [info, setInfo] = useState<{
    ultimaCarga: string | null;
    cargadoPor: string | null;
    conceptosConDato: number;
    totalConceptos: number;
  } | null>(null);

  useEffect(() => {
    const supabase = createClient();
    Promise.all([
      supabase
        .from("real_datos")
        .select("updated_at, updated_by")
        .order("updated_at", { ascending: false })
        .limit(1),
      supabase.from("conceptos_maestros").select("id", { count: "exact", head: true }),
      supabase.from("real_datos").select("concepto_id", { count: "exact", head: true }),
    ]).then(([ultima, totalConceptos, conDato]) => {
      setInfo({
        ultimaCarga: ultima.data?.[0]?.updated_at ?? null,
        cargadoPor: ultima.data?.[0]?.updated_by ?? null,
        conceptosConDato: conDato.count ?? 0,
        totalConceptos: totalConceptos.count ?? 0,
      });
    });
  }, []);

  return (
    <Card className="border-none bg-viola-light p-5 shadow-sm">
      <h2 className="mb-3 text-base font-bold text-viola-burg">Sincronización MCP</h2>
      <div className="flex flex-col gap-1 text-sm text-neutral-700">
        <p>
          Última carga de datos:{" "}
          <span className="font-semibold">
            {info?.ultimaCarga ? new Date(info.ultimaCarga).toLocaleString("es-AR") : "—"}
          </span>
        </p>
        <p>
          Cargado por: <Badge variant="outline">{info?.cargadoPor ?? "—"}</Badge>
        </p>
        <p>
          Registros cargados en real_datos: <span className="font-semibold">{info?.conceptosConDato ?? "—"}</span>
          {" "}(de {info?.totalConceptos ?? "—"} conceptos maestros)
        </p>
      </div>
    </Card>
  );
}

export function AdminDashboard() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-bold text-viola-burg">Administración</h1>
      <GestionUsuarios />
      <HistorialCambios />
      <SincronizacionMCP />
    </div>
  );
}
