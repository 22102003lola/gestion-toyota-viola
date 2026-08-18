export type SemaforoColor = "verde" | "amarillo" | "rojo";
export type Rol = "admin" | "analista" | "gerencia";

export interface Periodo {
  id: number;
  mes: number;
  anio: number;
  nombre_mes: string;
  orden: number;
  es_historico: boolean;
}

export interface ConceptoMaestro {
  id: number;
  nombre: string;
  categoria: string;
  subcategoria: string | null;
  orden: number;
  tiene_presupuesto: boolean;
  invert_sign: boolean;
  unidad: "pesos" | "unidades" | "porcentaje";
  es_total: boolean;
  es_subtotal: boolean;
  notas: string | null;
}

export interface Presupuesto {
  id: number;
  periodo_id: number;
  concepto_id: number;
  valor: number | null;
  updated_at: string;
  updated_by: string;
}

export interface RealDato {
  id: number;
  periodo_id: number;
  concepto_id: number;
  valor: number | null;
  es_sin_dato: boolean;
  es_parcial: boolean;
  nota: string | null;
  fuente: string | null;
  updated_at: string;
  updated_by: string;
}

export interface PresupuestoHistorial {
  id: number;
  periodo_id: number;
  concepto_id: number;
  valor_anterior: number | null;
  valor_nuevo: number | null;
  cambiado_por: string | null;
  cambiado_at: string;
}

export interface Usuario {
  id: string;
  email: string;
  nombre: string | null;
  apellido: string | null;
  rol: Rol;
  activo: boolean;
  created_at: string;
}

export interface ControlRow {
  concepto: ConceptoMaestro;
  presupuesto: number | null;
  real: number | null;
  es_sin_dato: boolean;
  es_parcial: boolean;
  variacion_nominal: number | null;
  variacion_pct: number | null;
  semaforo: SemaforoColor | null;
  alerta: boolean;
  nota: string | null;
}

export const CATEGORIAS_ORDEN = [
  "VOLUMEN",
  "INGRESOS",
  "COSTOS DIRECTOS",
  "GASTOS FIJOS",
  "GASTOS VARIABLES",
  "GASTOS ESTRATEGICOS",
  "RESULTADOS",
] as const;
