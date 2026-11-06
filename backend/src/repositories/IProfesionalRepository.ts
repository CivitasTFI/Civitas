import { Profesional } from "../models/profesional";
import { PaginatedResponse } from "../types/pagination.types";
import type { ProfesionalListQuery } from "../types/profesional-list-query.types";

export interface IProfesionalRepository {
    getById(id: number): Promise<Profesional | null>;
    getAll(query: ProfesionalListQuery): Promise<PaginatedResponse<Profesional>>;
}