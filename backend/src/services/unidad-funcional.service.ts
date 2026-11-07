import { UnidadFuncional } from "../models/unidad-funcional.model";
import type { UnidadFuncionalReferenciasRepository } from "../repositories/unidad-funcional-referencias.repository";
import type {
  UnidadFuncionalRepository,
  UnidadFuncionalQuery,
} from "../repositories/unidad-funcional.repository";
import type { PaginatedResponse } from "../types/pagination.types";
import { AppError } from "../utils/app.error";
import type {
  ActualizarUnidadInput,
  CrearUnidadInput,
  ReemplazarUnidadInput,
} from "../validators/unidad-funcional.schema";

export class UnidadFuncionalService {
  constructor(
    private repository: UnidadFuncionalRepository,
    private referencias: UnidadFuncionalReferenciasRepository,
  ) {}

  async crear(datos: CrearUnidadInput): Promise<UnidadFuncional> {
    await this.validarConsorcio(datos.consorcio_id);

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

    if (datos.consorcio_id !== undefined) {
      await this.validarConsorcio(datos.consorcio_id);
    }

    const unidad = new UnidadFuncional({
      id: existente.id,
      piso_dpto: datos.piso_dpto ?? existente.piso_dpto,
      consorcio_id: datos.consorcio_id ?? existente.consorcio_id,
    });
    const actualizada = await this.repository.update(unidad);

    return this.exigirUnidad(actualizada);
  }

  async eliminar(id: number): Promise<UnidadFuncional> {
    await this.obtenerPorId(id);
    const vinculos = await this.referencias.obtenerVinculos(id);

    if (vinculos.residentes || vinculos.reclamos) {
      throw new AppError(
        409,
        "CONFLICT",
        "La unidad funcional tiene residentes o reclamos vinculados",
        vinculos,
      );
    }

    const eliminada = await this.repository.delete(id);

    return this.exigirUnidad(eliminada);
  }

  async obtenerTodos(
    query?: UnidadFuncionalQuery
  ): Promise<PaginatedResponse<UnidadFuncional>> {
    return this.repository.findAll(query);
  }

  async obtenerPorId(id: number): Promise<UnidadFuncional> {
    const unidad = await this.repository.findById(id);

    return this.exigirUnidad(unidad);
  }

  private exigirUnidad(unidad: UnidadFuncional | null): UnidadFuncional {
    if (unidad === null) {
      throw new AppError(404, "NOT_FOUND", "Unidad funcional no encontrada");
    }

    return unidad;
  }

  private async validarConsorcio(id: number): Promise<void> {
    if (!await this.referencias.existeConsorcio(id)) {
      throw new AppError(404, "NOT_FOUND", "Consorcio no encontrado");
    }
  }
}
