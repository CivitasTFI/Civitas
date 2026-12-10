import type { Paginated } from "./api.types";

export const estadosReclamo = [
  "Abierto", "En Licitacion", "Adjudicado", "En Tramite Admin", "Resuelto", "Cancelado",
] as const;
export const tiposReclamo = ["Mantenimiento", "Convivencia"] as const;

export type EstadoReclamo = (typeof estadosReclamo)[number];
export type TipoReclamo = (typeof tiposReclamo)[number];

/** Representación JSON de la API; las fechas llegan como textos ISO. */
export interface Reclamo {
  id: number;
  titulo: string;
  descripcion: string;
  estado: EstadoReclamo;
  fecha_creacion: string;
  consorcio_id: number;
  unidad_funcional_id?: number | null;
  presupuesto_id?: number | null;
  tipo_reclamo: TipoReclamo;
}

export interface ReclamosQuery {
  page?: number;
  limit?: number;
  sortBy?: "id" | "unidad_funcional_id";
  order?: "asc" | "desc";
  titulo?: string;
  estado?: EstadoReclamo;
  fecha_desde?: string;
  fecha_hasta?: string;
  unidad_funcional_id?: number;
  consorcio_id?: number;
  tipo_reclamo?: TipoReclamo;
}

export type ReclamosPaginados = Paginated<Reclamo>;

export type DatosReclamo = Omit<Reclamo, "id" | "fecha_creacion">

//PATCH
export type ActualizarReclamo = Partial<DatosReclamo>;
