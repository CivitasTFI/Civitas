import { Profesional } from "../models/profesional.model";
import type { ProfesionalRepository } from "./profesional.repository";
import { findMockByKey, paginateMock } from "../utils/mock-pagination";
import type { PaginatedResponse } from "../types/pagination.types";
import type { ProfesionalListQuery } from "../types/profesional-list-query.types";
import { personas, profesionales } from "../services/mock-data.service";
import type { Persona as PersonaType } from "../types/entities/persona.types";
import type {
  ActualizarProfesionalInput,
  CrearProfesionalInput,
  ReemplazarProfesionalInput,
} from "../validators/profesional.schema";

function instanciarDesdeEntrada(
  id: number,
  datos: CrearProfesionalInput | ReemplazarProfesionalInput,
): Profesional {
  return new Profesional(
    id,
    datos.nombre.trim(),
    datos.apellido.trim(),
    datos.dni.trim(),
    datos.email.trim(),
    datos.telefono?.trim() ?? "",
    datos.matricula.trim(),
    datos.especialidad.trim(),
  );
}

export class MockProfesionalRepository implements ProfesionalRepository {
  private readonly items: Profesional[] = profesionales.map((p) => Profesional.fromMock(
    p, personas.find((persona: PersonaType) => persona.id === p.persona_id) as PersonaType,
  ));
  private siguienteId = Math.max(0, ...personas.map(({ id }) => id)) + 1;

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

  async save(data: CrearProfesionalInput): Promise<Profesional> {
    const nuevo = instanciarDesdeEntrada(this.siguienteId, data);
    this.items.push(nuevo);
    this.siguienteId += 1;
    return nuevo;
  }

  async replace(id: number, data: ReemplazarProfesionalInput): Promise<Profesional | null> {
    const index = this.items.findIndex((profesional) => profesional.id === id);
    if (index === -1) return null;
    const reemplazo = instanciarDesdeEntrada(id, data);
    this.items[index] = reemplazo;
    return reemplazo;
  }

  async update(id: number, data: ActualizarProfesionalInput): Promise<Profesional | null> {
    const index = this.items.findIndex((profesional) => profesional.id === id);
    if (index === -1) return null;
    const actual = this.items[index].toJSON();
    const fusionado: ReemplazarProfesionalInput = {
      nombre: data.nombre ?? actual.nombre,
      apellido: data.apellido ?? actual.apellido,
      dni: data.dni ?? actual.dni,
      email: data.email ?? actual.email,
      telefono: data.telefono !== undefined ? data.telefono : actual.telefono,
      matricula: data.matricula ?? actual.matricula,
      especialidad: data.especialidad ?? actual.especialidad,
    };
    const actualizado = instanciarDesdeEntrada(id, fusionado);
    this.items[index] = actualizado;
    return actualizado;
  }

  async delete(id: number): Promise<boolean> {
    const index = this.items.findIndex((profesional) => profesional.id === id);
    if (index === -1) return false;
    this.items.splice(index, 1);
    return true;
  }
}