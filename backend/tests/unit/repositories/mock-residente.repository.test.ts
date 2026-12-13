import { beforeEach, describe, expect, it } from "vitest";
import { MockResidenteRepository } from "../../../src/repositories/mock-residente.repository";
import personas from "../../../src/mocks/persona.json";
import residentes from "../../../src/mocks/residente.json";

describe("MockResidenteRepository", () => {
  let repository: MockResidenteRepository;
  const datos = { nombre: "Ana", apellido: "Pérez", dni: "123", email: "ana@example.com" };

  beforeEach(() => { repository = new MockResidenteRepository(); });

  it("carga los residentes desde sus personas y devuelve una copia paginada del listado", async () => {
    const resultado = await repository.findAll();
    expect(resultado.data.map(({ id }) => id)).toEqual(
      residentes.map(({ persona_id }) => persona_id)
    );
    expect(resultado.data[0].dni).toBe(personas[0].dni);
    expect(resultado.meta).toEqual({
      page: 1,
      limit: 10,
      total: residentes.length,
      totalPages: Math.max(1, Math.ceil(residentes.length / 10)),
    });

    resultado.data.pop();
    const siguienteConsulta = await repository.findAll();
    expect(siguienteConsulta.data).toHaveLength(residentes.length);
  });

  it("filtra por nombre y apellido parcial sin distinguir mayúsculas ni espacios, y por DNI exacto", async () => {
    await repository.save({
      nombre: "Mariana",
      apellido: "Sosa",
      dni: "40111222",
      email: "mariana@example.com",
    });
    await repository.save({
      nombre: "Mario",
      apellido: "Sosa",
      dni: "401112229",
      email: "mario@example.com",
    });

    const porNombreYApellido = await repository.findAll({
      nombre: "  MARI ",
      apellido: " sosa ",
    });
    expect(porNombreYApellido.meta.total).toBe(2);
    expect(porNombreYApellido.data.map((r) => r.nombre)).toEqual(["Mariana", "Mario"]);

    const porDniExacto = await repository.findAll({ dni: " 40111222 " });
    expect(porDniExacto.meta.total).toBe(1);
    expect(porDniExacto.data[0].nombre).toBe("Mariana");
  });

  it("ordena por ID ascendente o descendente y pagina los resultados filtrados", async () => {
    const descendente = await repository.findAll({ order: "desc", page: 1, limit: 2 });
    const idsOrdenados = [...residentes.map((r) => r.persona_id)].sort((a, b) => b - a);

    expect(descendente.data.map((r) => r.id)).toEqual(idsOrdenados.slice(0, 2));
    expect(descendente.meta).toEqual({
      page: 1,
      limit: 2,
      total: residentes.length,
      totalPages: Math.ceil(residentes.length / 2),
    });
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
    expect((await repository.findAll()).data).toHaveLength(residentes.length);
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
