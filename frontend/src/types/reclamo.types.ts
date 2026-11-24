import type { Paginated } from "./api.types";

export type EstadoReclamo = "Abierto" | "En Licitacion" | "Adjudicado" | "En Tramite Admin" | "Resuelto" | "Cancelado";
export type TipoReclamo = "Mantenimiento" | "Convivencia";

/** Representación JSON de la API; las fechas llegan como textos ISO. */
export interface Reclamo {
  id: number;
  titulo: string;
  descripcion: string;
  estado: EstadoReclamo;
  fecha_creacion: string;
  unidad_funcional_id: number;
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
  tipo_reclamo?: TipoReclamo;
}

export type ReclamosPaginados = Paginated<Reclamo>;

export type DatosReclamo = Omit<Reclamo, "id" | "fecha_creacion">

//PATCH
export type ActualizarReclamo = Partial<DatosReclamo>;