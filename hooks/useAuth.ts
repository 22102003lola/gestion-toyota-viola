"use client";

import { useEffect, useState, useCallback } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import type { Usuario } from "@/lib/types";

interface AuthState {
  user: User | null;
  perfil: Usuario | null;
  loading: boolean;
}

export function useAuth() {
  const supabase = createClient();
  const [state, setState] = useState<AuthState>({
    user: null,
    perfil: null,
    loading: true,
  });

  const cargarPerfil = useCallback(async (user: User | null) => {
    if (!user) {
      setState({ user: null, perfil: null, loading: false });
      return;
    }
    // `usuarios` solo permite lectura vía service_role (RLS), así que el
    // perfil se resuelve en el servidor con la service role key.
    const res = await fetch("/api/me");
    const body = res.ok ? await res.json() : { perfil: null };
    setState({ user, perfil: (body.perfil as Usuario | null) ?? null, loading: false });
  }, []);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      cargarPerfil(user);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      cargarPerfil(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [supabase, cargarPerfil]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, [supabase]);

  return {
    user: state.user,
    perfil: state.perfil,
    isAdmin: state.perfil?.rol === "admin",
    loading: state.loading,
    signOut,
  };
}
