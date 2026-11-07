import personas from "../mocks/persona.json";
import residentes from "../mocks/residente.json";
import { Residente } from "../models/residente.model";
import type { CrearResidenteDto, ActualizarResidenteDto } from "../dtos/residente.dto";
import type { ResidenteRepository } from "./residente.repository";

export class MockResidenteRepository implements ResidenteRepository {
  private readonly items = residentes.map(({ persona_id }) => {
    const persona = personas.find(({ id }) => id === persona_id);
    if (!persona) {
      throw new Error(`No existe la persona del residente ${persona_id}`);
    }
    return new Residente(
      persona.id, persona.nombre, persona.apellido,
      String(persona.dni), persona.email, persona.telefono
    );
  });
  private siguienteId = Math.max(0, ...personas.map(({ id }) => id)) + 1;

  async findAll(): Promise<Residente[]> {
    return [...this.items];
  }

  async findById(id: number): Promise<Residente | null> {
    return this.items.find((residente) => residente.id === id) ?? null;
  }

  async save(data: CrearResidenteDto): Promise<Residente> {
    const nuevo = new Residente(
      this.siguienteId, data.nombre, data.apellido,
      data.dni, data.email, data.telefono
    );
    this.items.push(nuevo);
    this.siguienteId += 1;
    return nuevo;
  }

  async update(id: number, data: ActualizarResidenteDto): Promise<Residente | null> {
    const index = this.items.findIndex((residente) => residente.id === id);
    if (index === -1) return null;
    const actual = this.items[index];
    const actualizado = new Residente(
      actual.id, data.nombre ?? actual.nombre, data.apellido ?? actual.apellido,
      data.dni ?? actual.dni, data.email ?? actual.email,
      data.telefono ?? actual.telefono
    );
    this.items[index] = actualizado;
    return actualizado;
  }

  async delete(id: number): Promise<boolean> {
    const index = this.items.findIndex((residente) => residente.id === id);
    if (index === -1) return false;
    this.items.splice(index, 1);
    return true;
  }
}
