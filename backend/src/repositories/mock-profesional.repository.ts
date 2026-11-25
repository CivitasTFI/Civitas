import { Profesional } from "../models/profesional.model";
import type { ProfesionalRepository } from "./profesional.repository";
import { findMockByKey, paginateMock } from "../utils/mock-pagination";
import type { PaginatedResponse } from "../types/pagination.types";
import type { ProfesionalListQuery } from "../types/profesional-list-query.types";
import { personas, profesionales } from "../services/mock-data.service";
import type { Persona as PersonaType } from "../types/entities/persona.types";

export class MockProfesionalRepository implements ProfesionalRepository {
    private readonly items: Profesional[] = profesionales.map((p) => Profesional.fromMock(
        p, personas.find((persona: PersonaType) => persona.id === p.persona_id) as PersonaType));

    async findById(id: number): Promise<Profesional | null> {
        return findMockByKey(this.items, "id", id) ?? null;
    }

    async findAll({
        page,
        limit,
        sortBy = "id",
        order = "asc",
        nombre = "",
        apellido = "",
        especialidad = "",
        matricula = "",
    }: ProfesionalListQuery): Promise<PaginatedResponse<Profesional>> {
        const nombreBuscado = nombre.trim().toLowerCase();
        const apellidoBuscado = apellido.trim().toLowerCase();
        const especialidadBuscada = especialidad.trim().toLowerCase();
        const matriculaBuscada = matricula.trim().toLowerCase();

        const filtrados = this.items.filter(
            (profesional) =>
                profesional.nombre.toLowerCase().includes(nombreBuscado) &&
                profesional.apellido.toLowerCase().includes(apellidoBuscado) &&
                profesional.especialidadPublica.toLowerCase().includes(especialidadBuscada) &&
                profesional.matriculaPublica.toLowerCase().includes(matriculaBuscada),
        );

        return paginateMock(filtrados, sortBy, page, limit, order);
    }
}