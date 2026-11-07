import type { Profesional } from "../models/profesional.model";
import type { ProfesionalRepository } from "../repositories/profesional.repository";
import type { PaginatedResponse } from "../types/pagination.types";
import type { ProfesionalListQuery } from "../types/profesional-list-query.types";
import { AppError } from "../utils/app.error";

export class ProfesionalService {
    constructor(private readonly repository: ProfesionalRepository) {}

    async obtenerPorId(id: number): Promise<Profesional> {
        const profesional = await this.repository.findById(id);
        if (!profesional) {
            throw new AppError(404, "NOT_FOUND", "Profesional no encontrado");
        }
        return profesional;
    }

    async obtenerTodos(
        query: ProfesionalListQuery,
    ): Promise<PaginatedResponse<Profesional>> {
        return this.repository.findAll(query);
    }
}
