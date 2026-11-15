import type { UnidadFuncional } from "../models/unidad-funcional.model";
import type { UnidadFuncional as UnidadFuncionalData } from "../types/entities/unidad-funcional.types";
import type { PaginatedResponse } from "../types/pagination.types";

export type CrearUnidadData = Omit<UnidadFuncionalData, "id">;

export interface UnidadFuncionalQuery {
  page?: number;
  limit?: number;
  sortBy?: "id" | "consorcio_id";
  order?: "asc" | "desc";
  consorcio_id?: number;
  piso_dpto?: string;
}

export interface UnidadFuncionalRepository {
  findAll(query?: UnidadFuncionalQuery): Promise<PaginatedResponse<UnidadFuncional>>;
  findById(id: number): Promise<UnidadFuncional | null>;
  save(data: CrearUnidadData): Promise<UnidadFuncional>;
  update(unidad: UnidadFuncional): Promise<UnidadFuncional | null>;
  delete(id: number): Promise<UnidadFuncional | null>;
}
