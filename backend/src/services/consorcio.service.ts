import { Consorcio } from "../models/consorcio.model";
import type {
  ConsorcioQuery,
  ConsorcioRepository,
} from "../repositories/consorcio.repository";
import type { PaginatedResponse } from "../types/pagination.types";
import type { CrearConsorcioInput } from "../validators/consorcio.schema";
import { AppError } from "../utils/app.error";

export class ConsorcioService {
  // Recibe la interfaz del repositorio, no una base de datos específica
  constructor(private repository: ConsorcioRepository) {}

  async crear(dto: CrearConsorcioInput): Promise<Consorcio> {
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
}
