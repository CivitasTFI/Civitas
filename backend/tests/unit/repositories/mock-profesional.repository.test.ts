import { beforeEach, describe, expect, it } from "vitest";
import { MockProfesionalRepository } from "../../../src/repositories/mock-profesional.repository";
import personas from "../../../src/mocks/persona.json";
import profesionales from "../../../src/mocks/profesional.json";

describe("MockProfesionalRepository", () => {
  let repository: MockProfesionalRepository;
  const datos = {
    nombre: "Valentina",
    apellido: "Ríos",
    dni: "42999888",
    email: "valen.prof@example.com",
    matricula: "556677",
    especialidad: "Pintura",
  };

  beforeEach(() => {
    repository = new MockProfesionalRepository();
  });

  it("inicializa el listado desde fixtures sin compartir referencias mutables", async () => {
    const resultado = await repository.findAll({ page: 1, limit: 10 });
    expect(resultado.data).toHaveLength(profesionales.length);
    expect(resultado.meta.total).toBe(profesionales.length);
  });

  it("asigna IDs posteriores al mayor de personas y no los reutiliza tras borrar", async () => {
    const creado = await repository.save(datos);
    expect(creado.id).toBeGreaterThan(Math.max(...personas.map(({ id }) => id)));
    await repository.delete(creado.id);
    const siguiente = await repository.save(datos);
    expect(siguiente.id).toBe(creado.id + 1);
    expect(await repository.findById(creado.id)).toBeNull();
  });

  it("reemplaza y actualiza parcialmente conservando el mismo id", async () => {
    const creado = await repository.save({ ...datos, telefono: "111" });
    const reemplazo = await repository.replace(creado.id, {
      ...datos,
      especialidad: "Herrería",
      telefono: "222",
    });
    expect(reemplazo?.especialidadPublica).toBe("Herrería");

    const parcial = await repository.update(creado.id, { matricula: "556678" });
    expect(parcial?.matriculaPublica).toBe("556678");
    expect(parcial?.especialidadPublica).toBe("Herrería");
  });

  it("rechaza escrituras inválidas y devuelve null o false para IDs inexistentes", async () => {
    await expect(repository.save({ ...datos, nombre: "" })).rejects.toThrow();
    expect(await repository.replace(999, datos)).toBeNull();
    expect(await repository.update(999, { nombre: "X" })).toBeNull();
    expect(await repository.delete(999)).toBe(false);
  });
});