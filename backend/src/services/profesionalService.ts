import { Profesional } from "../models/profesional";
import { IProfesionalRepository } from "../repositories/IProfesionalRepository";
import { PaginatedResponse } from "../types/pagination.types";
import type { ProfesionalListQuery } from "../types/profesional-list-query.types";
import { AppError } from "../utils/app.error";

export class ProfesionalService {
    constructor(private readonly profesionalRepository: IProfesionalRepository) {}

    async getProfesionalById(id: number): Promise<Profesional> {
        const profesional = await this.profesionalRepository.getById(id);
        if (!profesional) {
            throw new AppError(404, "NOT_FOUND", "Profesional no encontrado");
        }
        return profesional;
    }

    async getProfesionals(
        rawQuery: Record<string, unknown>,
    ): Promise<PaginatedResponse<Profesional>> {
        const query = this.buildListQuery(rawQuery);
        return this.profesionalRepository.getAll(query);
    }

    private buildListQuery(raw: Record<string, unknown>): ProfesionalListQuery {
        const page = Number(raw.page) || 1;
        const limit = Number(raw.limit) || 10;
        return { page, limit };
    }
}
