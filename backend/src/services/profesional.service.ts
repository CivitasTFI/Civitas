import type { Profesional } from "../models/profesional.model";
import type { ProfesionalRepository } from "../repositories/profesional.repository";
import type { PaginatedResponse } from "../types/pagination.types";
import type { ProfesionalListQuery } from "../types/profesional-list-query.types";
import type {
  ActualizarProfesionalInput,
  CrearProfesionalInput,
  ReemplazarProfesionalInput,
} from "../validators/profesional.schema";
import { AppError } from "../utils/app.error";

export class ProfesionalService {
  constructor(private readonly repository: ProfesionalRepository) {}

  async obtenerPorId(id: number): Promise<Profesional> {
    this.validarId(id);
    const profesional = await this.repository.findById(id);
    if (!profesional) {
      throw new AppError(404, "NOT_FOUND", "Profesional no encontrado");
    }
    return profesional;
  }

  obtenerTodos(query: ProfesionalListQuery): Promise<PaginatedResponse<Profesional>> {
    return this.repository.findAll(query);
  }

  crear(datos: CrearProfesionalInput): Promise<Profesional> {
    return this.repository.save(datos);
  }

  async reemplazar(id: number, datos: ReemplazarProfesionalInput): Promise<Profesional> {
    this.validarId(id);
    const profesional = await this.repository.replace(id, datos);
    if (!profesional) {
      throw new AppError(404, "NOT_FOUND", "Profesional no encontrado");
    }
    return profesional;
  }

  async actualizar(id: number, datos: ActualizarProfesionalInput): Promise<Profesional> {
    this.validarId(id);
    const profesional = await this.repository.update(id, datos);
    if (!profesional) {
      throw new AppError(404, "NOT_FOUND", "Profesional no encontrado");
    }
    return profesional;
  }

  async eliminar(id: number): Promise<void> {
    this.validarId(id);
    if (!await this.repository.delete(id)) {
      throw new AppError(404, "NOT_FOUND", "Profesional no encontrado");
    }
  }

  private validarId(id: number): void {
    if (!Number.isSafeInteger(id) || id <= 0) {
      throw new AppError(400, "INVALID_ID", "El ID debe ser un entero seguro positivo");
    }
  }
}
