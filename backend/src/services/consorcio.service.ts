import type { Consorcio } from "../models/consorcio.model";
import type {
  ConsorcioQuery,
  ConsorcioRepository,
  ActualizarConsorcioData,
  CrearConsorcioData,
} from "../repositories/consorcio.repository";
import type { PaginatedResponse } from "../types/pagination.types";
import { AppError } from "../utils/app.error";

export class ConsorcioService {
  // Recibe la interfaz del repositorio, no una base de datos específica
  constructor(private repository: ConsorcioRepository) {}

  async crear(dto: CrearConsorcioData): Promise<Consorcio> {
    // El repositorio asigna el ID y construye el modelo antes de guardarlo.
    return this.repository.save(dto);
  }

  async obtenerTodos(
    query?: ConsorcioQuery,
  ): Promise<PaginatedResponse<Consorcio>> {
    return this.repository.findAll(query);
  }

  async obtenerPorId(id: number): Promise<Consorcio> {
    const consorcio = await this.repository.findById(id);
    if (!consorcio) {
      throw new AppError(404, "NOT_FOUND", "Consorcio no encontrado");
    }
    return consorcio;
  }

  async actualizar(id: number, dto: ActualizarConsorcioData): Promise<Consorcio> {
    const actualizado = await this.repository.update(id, dto);
    if (!actualizado) {
      throw new AppError(404, "NOT_FOUND", "Consorcio no encontrado");
    }
    return actualizado;
  }

  async eliminar(id: number): Promise<void> {
    const eliminado = await this.repository.delete(id);
    if (!eliminado) {
      throw new AppError(404, "NOT_FOUND", "Consorcio no encontrado");
    }
  }
}
