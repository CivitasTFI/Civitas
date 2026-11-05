import { UnidadFuncional } from "../models/UnidadFuncional";
import type { IUnidadFuncionalReferenciasRepository } from "../repositories/IUnidadFuncionalReferenciasRepository";
import type {
  IUnidadFuncionalRepository,
  UnidadFuncionalQuery,
} from "../repositories/IUnidadFuncionalRepository";
import type { PaginatedResponse } from "../types/pagination.types";
import { AppError } from "../utils/AppError";
import type {
  ActualizarUnidadInput,
  CrearUnidadInput,
  ReemplazarUnidadInput,
} from "../validators/unidad.schema";

export class UnidadFuncionalService {
  constructor(
    private repository: IUnidadFuncionalRepository,
    private referencias: IUnidadFuncionalReferenciasRepository,
  ) {}

  async crear(datos: CrearUnidadInput): Promise<UnidadFuncional> {
    if (!await this.referencias.existeConsorcio(datos.consorcio_id)) {
      throw new AppError(404, "NOT_FOUND", "Consorcio no encontrado");
    }

    const id = await this.repository.nextId();
    const unidad = new UnidadFuncional({
      id,
      piso_dpto: datos.piso_dpto,
      consorcio_id: datos.consorcio_id,
    });

    return this.repository.save(unidad);
  }

  async reemplazar(id: number, datos: ReemplazarUnidadInput): Promise<UnidadFuncional> {
    return this.actualizar(id, datos);
  }

  async actualizar(id: number, datos: ActualizarUnidadInput): Promise<UnidadFuncional> {
    const existente = await this.obtenerPorId(id);

    if (
      datos.consorcio_id !== undefined &&
      !await this.referencias.existeConsorcio(datos.consorcio_id)
    ) {
      throw new AppError(404, "NOT_FOUND", "Consorcio no encontrado");
    }

    const unidad = new UnidadFuncional({
      id: existente.id,
      piso_dpto: datos.piso_dpto ?? existente.piso_dpto,
      consorcio_id: datos.consorcio_id ?? existente.consorcio_id,
    });
    const actualizada = await this.repository.update(unidad);

    if (actualizada === null) {
      throw new AppError(404, "NOT_FOUND", "Unidad funcional no encontrada");
    }

    return actualizada;
  }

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
