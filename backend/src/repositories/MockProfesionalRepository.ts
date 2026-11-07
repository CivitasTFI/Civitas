import { Profesional } from "../models/profesional";
import { IProfesionalRepository } from "./IProfesionalRepository";
import { paginateMock } from "../utils/mock-pagination";
import { PaginatedResponse } from "../types/pagination.types";
import type { ProfesionalListQuery } from "../types/profesional-list-query.types";
import { personas, profesionales } from "../services/mock-data.service";
import { Persona as PersonaType } from "../types/entities/persona.types";

export class MockProfesionalRepository implements IProfesionalRepository {
    // profesionals toma el valor de profesionales, el cual es un array de ProfesionalType (datos mock)
    // mapeado para representar los mock como interfaces y pasarlos a objetos con la función fromMock
    private profesionals: Profesional[] = profesionales.map((p) => Profesional.fromMock(
        p, personas.find((persona: PersonaType) => persona.id === p.persona_id) as PersonaType));

    async getById(id: number): Promise<Profesional | null> {
        return this.profesionals.find((p) => p.Id === id) ?? null;
    }

    async getAll(query: ProfesionalListQuery): Promise<PaginatedResponse<Profesional>> {
        return paginateMock<Profesional, "Id">(
            this.profesionals,
            "Id",
            query.page,
            query.limit,
        );
    }
}
