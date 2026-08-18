"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { ConceptoMaestro } from "@/lib/types";

export function useConceptos() {
  const [conceptos, setConceptos] = useState<ConceptoMaestro[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("conceptos_maestros")
      .select("*")
      .order("orden")
      .then(({ data }) => {
        setConceptos((data ?? []) as ConceptoMaestro[]);
        setLoading(false);
      });
  }, []);

  return { conceptos, loading };
}
