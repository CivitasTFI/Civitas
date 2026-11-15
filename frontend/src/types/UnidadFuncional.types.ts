import type { Paginated } from "./Api.types";

export interface UnidadFuncional {
  id: number;
  piso_dpto: string;
  consorcio_id: number;
}

export type DatosUnidadFuncional = Omit<UnidadFuncional, "id">;

export interface UnidadesQuery {
  page?: number;
  limit?: number;
  sortBy?: "id" | "consorcio_id";
  order?: "asc" | "desc";
  consorcio_id?: number;
  piso_dpto?: string;
}

export type UnidadesPaginadas = Paginated<UnidadFuncional>;

/** Campos editables en PATCH (al menos uno requerido por el backend). */
export type ActualizarUnidadFuncional = Partial<DatosUnidadFuncional>;
