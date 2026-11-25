import type { ResidenteRepository } from "../repositories/residente.repository";
import type { Residente } from "../models/residente.model";
import type { CrearResidenteDto, ActualizarResidenteDto } from "../dtos/residente.dto";
import type { PaginatedResponse } from "../types/pagination.types";
import type { ResidenteListQuery } from "../types/residente-list-query.types";
import { AppError } from "../utils/app.error";

export class ResidenteService {
  constructor(private repository: ResidenteRepository) {}

  obtenerTodos(query: ResidenteListQuery): Promise<PaginatedResponse<Residente>> {
    return this.repository.findAll(query);
  }

  async obtenerPorId(id: number): Promise<Residente> {
    this.validarId(id);
    const residente = await this.repository.findById(id);
    if (!residente) throw new AppError(404, "NOT_FOUND", "Residente no encontrado");
    return residente;
  }

  crear(dto: CrearResidenteDto): Promise<Residente> {
    return this.repository.save(dto);
  }

  async actualizar(id: number, dto: ActualizarResidenteDto): Promise<Residente> {
    this.validarId(id);
    const residente = await this.repository.update(id, dto);
    if (!residente) throw new AppError(404, "NOT_FOUND", "Residente no encontrado");
    return residente;
  }

  async eliminar(id: number): Promise<void> {
    this.validarId(id);
    if (!await this.repository.delete(id)) {
      throw new AppError(404, "NOT_FOUND", "Residente no encontrado");
    }
  }

  private validarId(id: number): void {
    if (!Number.isSafeInteger(id) || id <= 0) {
      throw new AppError(400, "INVALID_ID", "El ID debe ser un entero seguro positivo");
    }
  }
}