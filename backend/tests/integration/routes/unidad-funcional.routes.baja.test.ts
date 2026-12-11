import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { crearApp } from "../../../src/app";
import unidades from "../../../src/mocks/unidad-funcional.json";
import { MockUnidadFuncionalReferenciasRepository } from "../../../src/repositories/mock-unidad-funcional-referencias.repository";
import { MockUnidadFuncionalRepository } from "../../../src/repositories/mock-unidad-funcional.repository";
import { reclamoRepository } from "../../../src/routes/reclamo.routes";
import { unidadFuncionalRepository } from "../../../src/routes/unidad-funcional.routes";
import type { Reclamo } from "../../../src/types/entities/reclamo.types";
import type { UnidadFuncional } from "../../../src/types/entities/unidad-funcional.types";
import { comprobarListadoInicial, comprobarRechazoSinCambios } from "../helpers/unidades-http";

const datosAlta = { piso_dpto: "PB D", consorcio_id: 2 };
const primerIdNuevo = Math.max(...unidades.map((unidad) => unidad.id)) + 1;

async function crearUnidadLibre(app: ReturnType<typeof crearApp>): Promise<UnidadFuncional> {
  const response = await request(app).post("/api/unidades").send(datosAlta).expect(201);
  return response.body.data;
}

async function crearReclamoParaUnidad(
  app: ReturnType<typeof crearApp>,
  idUnidad: number,
): Promise<Reclamo> {
  const unidad = await unidadFuncionalRepository.findById(idUnidad);
  if (!unidad) throw new Error(`No existe la unidad funcional ${idUnidad}`);
  const response = await request(app).post("/api/reclamos").send({
    titulo: "Filtración",
    descripcion: "Hay humedad en la unidad",
    estado: "Abierto",
    consorcio_id: unidad.consorcio_id,
    unidad_funcional_id: idUnidad,
    tipo_reclamo: "Mantenimiento",
  }).expect(201);
  return response.body.data;
}

describe("DELETE /api/unidades/:id", () => {
  let app: ReturnType<typeof crearApp>;

  beforeEach(() => {
    unidadFuncionalRepository.reset();
    reclamoRepository.reset();
    app = crearApp();
  });
  afterEach(() => vi.restoreAllMocks());

  it("elimina una unidad sin vínculos sin requerir body y responde 200 con el formato unificado", async () => {
    const creada = await crearUnidadLibre(app);

    const response = await request(app)
      .delete(`/api/unidades/${creada.id}`)
      .expect(200)
      .expect("Content-Type", /json/);

    expect(response.body).toEqual({ success: true, data: creada });
  });

  it("deja de mostrar la unidad en el detalle y los filtros y actualiza los totales del listado", async () => {
    const creada = await crearUnidadLibre(app);
    await request(app).delete(`/api/unidades/${creada.id}`).expect(200);

    const detalle = await request(app).get(`/api/unidades/${creada.id}`).expect(404);
    const filtrado = await request(app)
      .get("/api/unidades")
      .query({ consorcio_id: creada.consorcio_id, piso_dpto: creada.piso_dpto, page: 1, limit: 1 })
      .expect(200);

    expect(detalle.body).toEqual({
      success: false,
      error: { code: "NOT_FOUND", message: "Unidad funcional no encontrada" },
    });
    expect(filtrado.body).toEqual({
      success: true,
      data: { data: [], meta: { page: 1, limit: 1, total: 0, totalPages: 0 } },
    });
    await comprobarListadoInicial(app);
  });

  it("conserva la secuencia de IDs después de una baja sin reutilizar el ID eliminado", async () => {
    const primera = await crearUnidadLibre(app);
    await request(app).delete(`/api/unidades/${primera.id}`).expect(200);

    const siguiente = await crearUnidadLibre(app);

    expect(siguiente.id).toBe(primera.id + 1);
    await request(app).get(`/api/unidades/${primera.id}`).expect(404);
    const detalle = await request(app).get(`/api/unidades/${siguiente.id}`).expect(200);
    expect(detalle.body).toEqual({ success: true, data: siguiente });
  });

  it("interpreta numéricamente un ID con ceros iniciales al eliminar", async () => {
    const creada = await crearUnidadLibre(app);

    const response = await request(app)
      .delete(`/api/unidades/${String(creada.id).padStart(3, "0")}`)
      .expect(200);

    expect(response.body).toEqual({ success: true, data: creada });
    await comprobarListadoInicial(app);
  });

  it("devuelve 404 al repetir una baja sin eliminar otra unidad", async () => {
    const creada = await crearUnidadLibre(app);
    await request(app).delete(`/api/unidades/${creada.id}`).expect(200);

    const repetida = await request(app).delete(`/api/unidades/${creada.id}`).expect(404);

    expect(repetida.body).toEqual({
      success: false,
      error: { code: "NOT_FOUND", message: "Unidad funcional no encontrada" },
    });
    await comprobarListadoInicial(app);
  });

  it.each([
    { id: 1, vinculos: { residentes: true, reclamos: true } },
    { id: 2, vinculos: { residentes: true, reclamos: true } },
    { id: 3, vinculos: { residentes: true, reclamos: false } },
  ])("bloquea la baja de la unidad $id del fixture con 409 e informa los vínculos", async ({ id, vinculos }) => {
    const response = await request(app)
      .delete(`/api/unidades/${id}`)
      .expect(409)
      .expect("Content-Type", /json/);

    expect(response.body).toEqual({
      success: false,
      error: {
        code: "CONFLICT",
        message: expect.stringMatching(/residentes|reclamos|vínculos/i),
        details: vinculos,
      },
    });
    await comprobarRechazoSinCambios(app);
  });

  it("bloquea la baja de una unidad con un reclamo nuevo hasta que se elimina el reclamo", async () => {
    const unidad = await crearUnidadLibre(app);
    const reclamo = await crearReclamoParaUnidad(app, unidad.id);
    const response = await request(app).delete(`/api/unidades/${unidad.id}`).expect(409);

    expect(response.body).toEqual({
      success: false,
      error: {
        code: "CONFLICT",
        message: expect.stringMatching(/residentes|reclamos|vínculos/i),
        details: { residentes: false, reclamos: true },
      },
    });
    await request(app).get(`/api/unidades/${unidad.id}`).expect(200);
    await request(app).delete(`/api/reclamos/${reclamo.id}`).expect(200);
    await request(app).delete(`/api/unidades/${unidad.id}`).expect(200);
  });

  it("protege la unidad de destino al reasignar un reclamo y libera la anterior", async () => {
    const origen = await crearUnidadLibre(app);
    const destino = await crearUnidadLibre(app);
    const reclamo = await crearReclamoParaUnidad(app, origen.id);

    await request(app)
      .patch(`/api/reclamos/${reclamo.id}`)
      .send({ unidad_funcional_id: destino.id })
      .expect(200);

    await request(app).delete(`/api/unidades/${destino.id}`).expect(409);
    await request(app).delete(`/api/unidades/${origen.id}`).expect(200);
  });

  it("espera un alta de reclamo en curso antes de comprobar los vínculos para la baja", async () => {
    const unidad = await crearUnidadLibre(app);
    let liberarGuardado!: () => void;
    const guardadoBloqueado = new Promise<void>((resolve) => {
      liberarGuardado = resolve;
    });
    const guardarOriginal = reclamoRepository.save.bind(reclamoRepository);
    const guardar = vi.spyOn(reclamoRepository, "save").mockImplementationOnce(async (datos) => {
      await guardadoBloqueado;
      return guardarOriginal(datos);
    });

    const alta = crearReclamoParaUnidad(app, unidad.id);
    const baja = vi.waitFor(() => expect(guardar).toHaveBeenCalledOnce()).then(() =>
      request((req, res) => {
        setImmediate(liberarGuardado);
        app(req, res);
      }).delete(`/api/unidades/${unidad.id}`).expect(409),
    ).finally(liberarGuardado);

    await Promise.all([alta, baja]);
  });

  it.each(["0", "abc", "9007199254740992"])(
    "rechaza el ID inválido '%s' con 400 sin cambiar el estado",
    async (id) => {
      const response = await request(app).delete(`/api/unidades/${id}`).expect(400);

      expect(response.body).toEqual({
        success: false,
        error: { code: "INVALID_ID", message: expect.stringMatching(/entero.*seguro.*positivo/i) },
      });
      await comprobarRechazoSinCambios(app);
    },
  );

  it.each([primerIdNuevo, Number.MAX_SAFE_INTEGER])(
    "devuelve 404 para el ID válido inexistente %s sin alterar registros ni la secuencia",
    async (id) => {
      const response = await request(app).delete(`/api/unidades/${id}`).expect(404);

      expect(response.body).toEqual({
        success: false,
        error: { code: "NOT_FOUND", message: "Unidad funcional no encontrada" },
      });
      await comprobarRechazoSinCambios(app);
    },
  );

  it("devuelve 404 si el repositorio informa que la unidad ya no existe al eliminar", async () => {
    const creada = await crearUnidadLibre(app);
    vi.spyOn(MockUnidadFuncionalRepository.prototype, "delete").mockResolvedValue(null);

    const response = await request(app).delete(`/api/unidades/${creada.id}`).expect(404);

    expect(response.body).toEqual({
      success: false,
      error: { code: "NOT_FOUND", message: "Unidad funcional no encontrada" },
    });
    const detalle = await request(app).get(`/api/unidades/${creada.id}`).expect(200);
    expect(detalle.body).toEqual({ success: true, data: creada });
    const listado = await request(app).get("/api/unidades").expect(200);
    expect(listado.body.data.data).toEqual([...unidades, creada]);
  });

  it.each(["vinculos", "baja"] as const)(
    "responde 500 con un mensaje genérico ante un fallo de %s sin eliminar registros",
    async (etapa) => {
      const creada = await crearUnidadLibre(app);
      const error = new Error(`Fallo privado de ${etapa}`);
      const operaciones = {
        vinculos: vi.spyOn(MockUnidadFuncionalReferenciasRepository.prototype, "obtenerVinculos"),
        baja: vi.spyOn(MockUnidadFuncionalRepository.prototype, "delete"),
      };
      operaciones[etapa].mockRejectedValue(error);
      vi.spyOn(console, "error").mockImplementation(() => {});

      const response = await request(app).delete(`/api/unidades/${creada.id}`).expect(500);

      expect(response.body).toEqual({
        success: false,
        error: { code: "INTERNAL_SERVER_ERROR", message: "Error interno del servidor" },
      });
      if (etapa === "vinculos") {
        expect(operaciones.baja).not.toHaveBeenCalled();
      }
      const detalle = await request(app).get(`/api/unidades/${creada.id}`).expect(200);
      expect(detalle.body).toEqual({ success: true, data: creada });
      const listado = await request(app).get("/api/unidades").expect(200);
      expect(listado.body.data.data).toEqual([...unidades, creada]);
    },
  );

  it("comparte las bajas entre aplicaciones sin modificar los fixtures", async () => {
    const originales = structuredClone(unidades);
    const creada = await crearUnidadLibre(app);
    const otraApp = crearApp();
    const creadaEnOtraApp = await crearUnidadLibre(otraApp);

    await request(app).delete(`/api/unidades/${creada.id}`).expect(200);

    await request(otraApp).get(`/api/unidades/${creada.id}`).expect(404);
    await request(app).get(`/api/unidades/${creadaEnOtraApp.id}`).expect(200);
    const otroListado = await request(otraApp).get("/api/unidades").expect(200);
    expect(otroListado.body.data.meta.total).toBe(unidades.length + 1);
    expect(unidades).toEqual(originales);
  });
});

