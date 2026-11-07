import { describe, expect, it, vi } from "vitest";
import { UnidadFuncional } from "../../src/models/unidad-funcional.model";
import type { IUnidadFuncionalReferenciasRepository } from "../../src/repositories/IUnidadFuncionalReferenciasRepository";
import type {
  UnidadFuncionalRepository,
  UnidadFuncionalQuery,
} from "../../src/repositories/unidad-funcional.repository";
import { UnidadFuncionalService } from "../../src/services/unidad-funcional.service";
import { AppError } from "../../src/utils/app.error";

function crearContexto() {
  const repository = {
    findAll: vi.fn<UnidadFuncionalRepository["findAll"]>(),
    findById: vi.fn<UnidadFuncionalRepository["findById"]>(),
    nextId: vi.fn<UnidadFuncionalRepository["nextId"]>(),
    save: vi.fn<UnidadFuncionalRepository["save"]>(),
    update: vi.fn<UnidadFuncionalRepository["update"]>(),
    delete: vi.fn<UnidadFuncionalRepository["delete"]>(),
  } satisfies UnidadFuncionalRepository;

  const referencias = {
    existeConsorcio: vi.fn<IUnidadFuncionalReferenciasRepository["existeConsorcio"]>(),
    obtenerVinculos: vi.fn<IUnidadFuncionalReferenciasRepository["obtenerVinculos"]>(),
  } satisfies IUnidadFuncionalReferenciasRepository;

  return { repository, service: new UnidadFuncionalService(repository, referencias) };
}

describe("UnidadFuncionalService", () => {
  describe("obtenerTodos", () => {
    it("pasa los parámetros al repositorio y devuelve sus datos y metadatos", async () => {
      const { repository, service } = crearContexto();
      const query: UnidadFuncionalQuery = {
        page: 1,
        limit: 2,
        sortBy: "consorcio_id",
        order: "desc",
        consorcio_id: 2,
        piso_dpto: "c",
      };
      const resultado = {
        data: [new UnidadFuncional({ id: 3, piso_dpto: "1° C", consorcio_id: 2 })],
        meta: { page: 1, limit: 2, total: 1, totalPages: 1 },
      };
      repository.findAll.mockResolvedValue(resultado);

      await expect(service.obtenerTodos(query)).resolves.toEqual(resultado);
      expect(repository.findAll).toHaveBeenCalledExactlyOnceWith(query);
    });

    it("permite consultar el listado sin parámetros", async () => {
      const { repository, service } = crearContexto();
      const resultado = {
        data: [new UnidadFuncional({ id: 1, piso_dpto: "3° A", consorcio_id: 1 })],
        meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
      };
      repository.findAll.mockResolvedValue(resultado);

      await expect(service.obtenerTodos()).resolves.toEqual(resultado);
      expect(repository.findAll).toHaveBeenCalledTimes(1);
    });

    it("devuelve un listado vacío con sus metadatos sin generar un error 404", async () => {
      const { repository, service } = crearContexto();
      const query = { consorcio_id: 999 };
      const resultado = {
        data: [],
        meta: { page: 1, limit: 10, total: 0, totalPages: 0 },
      };
      repository.findAll.mockResolvedValue(resultado);

      await expect(service.obtenerTodos(query)).resolves.toEqual(resultado);
      expect(repository.findAll).toHaveBeenCalledExactlyOnceWith(query);
    });
  });

  describe("obtenerPorId", () => {
    it("consulta el ID numérico y devuelve la unidad encontrada", async () => {
      const { repository, service } = crearContexto();
      const unidad = new UnidadFuncional({ id: 3, piso_dpto: "1° C", consorcio_id: 2 });
      repository.findById.mockResolvedValue(unidad);

      await expect(service.obtenerPorId(3)).resolves.toEqual(unidad);
      expect(repository.findById).toHaveBeenCalledExactlyOnceWith(3);
    });

    it("genera el AppError 404 acordado cuando la unidad no existe", async () => {
      const { repository, service } = crearContexto();
      repository.findById.mockResolvedValue(null);

      const consulta = service.obtenerPorId(999);

      await expect(consulta).rejects.toBeInstanceOf(AppError);
      await expect(consulta).rejects.toMatchObject({
        statusCode: 404,
        code: "NOT_FOUND",
        message: "Unidad funcional no encontrada",
      });
      expect(repository.findById).toHaveBeenCalledExactlyOnceWith(999);
    });
  });

  it.each(["listado", "detalle"] as const)(
    "propaga un fallo del repositorio al consultar el %s",
    async (caso) => {
      const { repository, service } = crearContexto();
      const error = new Error("Fallo del repositorio");
      repository.findAll.mockRejectedValue(error);
      repository.findById.mockRejectedValue(error);

      const consulta = caso === "listado"
        ? service.obtenerTodos()
        : service.obtenerPorId(1);

      await expect(consulta).rejects.toBe(error);
    }
  );
});
