// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import {
  actualizarProfesional,
  crearProfesional,
  eliminarProfesional,
  listarProfesionales,
  obtenerProfesional,
  reemplazarProfesional,
} from "../../../src/services/profesionales-api.service";
import { requiereBackend } from "./integration";

describe("API — profesionales", () => {
  beforeAll(requiereBackend);

  it("lista profesionales paginados", async () => {
    const resultado = await listarProfesionales({ page: 1, limit: 10 });

    expect(resultado.meta).toMatchObject({
      page: 1,
      limit: 10,
      total: expect.any(Number),
      totalPages: expect.any(Number),
    });
    expect(resultado.data.length).toBeGreaterThan(0);
    expect(resultado.data[0]).toMatchObject({
      id: expect.any(Number),
      nombre: expect.any(String),
      apellido: expect.any(String),
      matricula: expect.any(String),
      especialidad: expect.any(String),
    });
  });

  it("filtra y ordena el listado", async () => {
    const filtrado = await listarProfesionales({
      matricula: "789",
      especialidad: "Plom",
      order: "desc",
    });

    expect(filtrado.meta.total).toBe(1);
    expect(filtrado.data[0]).toMatchObject({
      id: 5,
      matricula: "789012",
      especialidad: "Plomería",
    });
  });

  it("obtiene un profesional por id (fixture persona_id 5)", async () => {
    const profesional = await obtenerProfesional(5);

    expect(profesional).toMatchObject({
      id: 5,
      nombre: "Ana",
      apellido: "López",
      email: "ana.lopez@profesional.com",
      matricula: "789012",
      especialidad: "Plomería",
    });
  });

  it("crea, actualiza y elimina contra el backend en memoria", async () => {
    const datos = {
      nombre: "Bruno",
      apellido: "Test",
      dni: "38999000",
      email: "bruno.test@profesional.com",
      matricula: "111222",
      especialidad: "Pruebas",
      telefono: "2914111222",
    };

    const creado = await crearProfesional(datos);
    expect(creado).toMatchObject(datos);
    expect(creado.id).toBeGreaterThan(5);

    try {
      const editado = await reemplazarProfesional(creado.id, {
        ...datos,
        especialidad: "Gasista",
      });
      expect(editado.especialidad).toBe("Gasista");

      const parcial = await actualizarProfesional(creado.id, { matricula: "111223" });
      expect(parcial.matricula).toBe("111223");

      await expect(obtenerProfesional(creado.id)).resolves.toMatchObject({ id: creado.id });

      await expect(eliminarProfesional(creado.id)).resolves.toEqual({
        message: "Profesional eliminado correctamente.",
      });

      await expect(obtenerProfesional(creado.id)).rejects.toMatchObject({ status: 404 });
    } finally {
      try {
        await eliminarProfesional(creado.id);
      } catch {
        // ya eliminado
      }
    }
  });
});
