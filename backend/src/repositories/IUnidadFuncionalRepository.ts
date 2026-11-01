import type { UnidadFuncional } from "../models/UnidadFuncional";
import type { PaginatedResponse } from "../types/pagination.types";

export interface UnidadFuncionalQuery {
  page?: number;
  limit?: number;
  sortBy?: "id" | "consorcio_id";
  order?: "asc" | "desc";
}

export interface IUnidadFuncionalRepository {
  findAll(query?: UnidadFuncionalQuery): Promise<PaginatedResponse<UnidadFuncional>>;
  findById(id: number): Promise<UnidadFuncional | null>;
}
