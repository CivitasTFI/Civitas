import { beforeEach, describe, expect, it } from "vitest";
import { MockResidenteRepository } from "../../src/repositories/mock-residente.repository";
import personas from "../../src/mocks/persona.json";
import residentes from "../../src/mocks/residente.json";

describe("MockResidenteRepository", () => {
  let repository: MockResidenteRepository;
  const datos = { nombre: "Ana", apellido: "Pérez", dni: "123", email: "ana@example.com" };

  beforeEach(() => { repository = new MockResidenteRepository(); });

  it("carga los residentes desde sus personas y devuelve una copia del listado", async () => {
    const lista = await repository.findAll();
    expect(lista.map(({ id }) => id)).toEqual(residentes.map(({ persona_id }) => persona_id));
    expect(lista[0].dni).toBe(String(personas[0].dni));
    lista.pop();
    expect(await repository.findAll()).toHaveLength(residentes.length);
  });

  it("reserva IDs posteriores a todas las personas y no los reutiliza al borrar", async () => {
    const creado = await repository.save(datos);
    expect(creado.id).toBe(Math.max(...personas.map(({ id }) => id)) + 1);
    await repository.delete(creado.id);
    const siguiente = await repository.save(datos);
    expect(siguiente.id).toBe(creado.id + 1);
    expect(await repository.findById(creado.id)).toBeNull();
  });

  it("conserva los campos al actualizar parcialmente y permite vaciar el teléfono", async () => {
    const creado = await repository.save({ ...datos, telefono: "123" });
    const actualizado = await repository.update(creado.id, { telefono: "" });
    expect(actualizado?.toJSON()).toEqual({ ...creado.toJSON(), telefono: "" });
    expect(await repository.findById(creado.id)).toBe(actualizado);
  });

  it("no altera el estado si el modelo rechaza una escritura", async () => {
    await expect(repository.save({ ...datos, nombre: "" })).rejects.toThrow();
    expect(await repository.findAll()).toHaveLength(residentes.length);
    const original = await repository.findById(1);
    await expect(repository.update(1, { dni: "" })).rejects.toThrow();
    expect(await repository.findById(1)).toBe(original);
    const creado = await repository.save(datos);
    expect(creado.id).toBe(Math.max(...personas.map(({ id }) => id)) + 1);
  });

  it("devuelve ausencia para operaciones sobre IDs inexistentes", async () => {
    expect(await repository.findById(999)).toBeNull();
    expect(await repository.update(999, {})).toBeNull();
    expect(await repository.delete(999)).toBe(false);
  });
});
