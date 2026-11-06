import type { UnidadFuncional } from "../models/UnidadFuncional";
import type {
  IUnidadFuncionalRepository,
  UnidadFuncionalQuery,
} from "../repositories/IUnidadFuncionalRepository";
import type { PaginatedResponse } from "../types/pagination.types";
import { AppError } from "../utils/AppError";

export class UnidadFuncionalService {
  constructor(private repository: IUnidadFuncionalRepository) {}

  async obtenerTodos(
    query?: UnidadFuncionalQuery
  ): Promise<PaginatedResponse<UnidadFuncional>> {
    return this.repository.findAll(query);
  }

  async obtenerPorId(id: number): Promise<UnidadFuncional> {
    const unidad = await this.repository.findById(id);

    if (unidad === null) {
      throw new AppError(404, "NOT_FOUND", "Unidad funcional no encontrada");
    }

    return unidad;
  }
}
