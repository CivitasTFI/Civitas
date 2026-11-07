import type { UnidadFuncional } from "../models/unidad-funcional.model";
import type {
  UnidadFuncionalRepository,
  UnidadFuncionalQuery,
} from "../repositories/unidad-funcional.repository";
import type { PaginatedResponse } from "../types/pagination.types";
import { AppError } from "../utils/app.error";

export class UnidadFuncionalService {
  constructor(private repository: UnidadFuncionalRepository) {}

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
