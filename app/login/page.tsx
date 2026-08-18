"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (authError) {
      setError("Email o contraseña incorrectos.");
      return;
    }

    router.push("/dashboard/postventa");
    router.refresh();
  }

  return (
    <div
      className="flex min-h-screen w-full flex-col items-center justify-center px-4 py-12"
      style={{
        background: "linear-gradient(180deg, #2D0A0A 0%, #8B1A1A 100%)",
      }}
    >
      <div className="mb-8 flex flex-col items-center text-center">
        <h1 className="text-2xl font-bold text-white">Gestión Toyota Viola</h1>
        <p className="mt-1 text-sm text-neutral-300">by BRAVA</p>
      </div>

      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-xl">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nombre@toyotaviola.com.ar"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="password">Contraseña</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <p className="text-sm font-medium text-semaforo-rojo-txt">{error}</p>
          )}

          <Button
            type="submit"
            disabled={loading}
            className="mt-2 w-full bg-viola-accent text-white hover:bg-viola-red"
          >
            {loading ? "Ingresando..." : "Ingresar"}
          </Button>
        </form>
      </div>
    </div>
  );
}
