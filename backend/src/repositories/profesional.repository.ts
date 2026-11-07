import type { Profesional } from "../models/profesional.model";
import type { PaginatedResponse } from "../types/pagination.types";
import type { ProfesionalListQuery } from "../types/profesional-list-query.types";

export interface ProfesionalRepository {
    findById(id: number): Promise<Profesional | null>;
    findAll(query: ProfesionalListQuery): Promise<PaginatedResponse<Profesional>>;
}
