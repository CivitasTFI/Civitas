import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";
import app from "../../../src/app";
import { ResidenteService } from "../../../src/services/residente.service";
import personas from "../../../src/mocks/persona.json";
import residentes from "../../../src/mocks/residente.json";

afterEach(() => { vi.restoreAllMocks(); });

describe("API de residentes", () => {
  const datos = { nombre: "Lucas", apellido: "Pérez", dni: "38123456", email: "lucas@example.com" };

  it("expone el listado paginado y el detalle desde el router principal", async () => {
    const lista = await request(app).get("/api/residentes").expect(200);
    expect(lista.body.success).toBe(true);
    expect(lista.body.data.data).toHaveLength(residentes.length);
    expect(lista.body.data.meta).toEqual({
      page: 1,
      limit: 10,
      total: residentes.length,
      totalPages: Math.max(1, Math.ceil(residentes.length / 10)),
    });

    const persona = personas.find(({ id }) => id === residentes[0].persona_id)!;
    const detalle = await request(app).get(`/api/residentes/00${persona.id}`).expect(200);
    const { id, dni, ...resto } = persona;
    expect(detalle.body).toEqual({
      success: true,
      data: { ...resto, personaId: id, dni: String(dni), nombreCompleto: `${persona.nombre} ${persona.apellido}` },
    });
  });

  describe("filtros, orden y paginación en GET /api/residentes", () => {
    it("filtra por nombre, apellido y dni combinados y pagina los resultados", async () => {
      const creado = await request(app)
        .post("/api/residentes")
        .send({ nombre: "Valentina", apellido: "Ríos", dni: "42999888", email: "valen@example.com" })
        .expect(201);

      try {
        const res = await request(app)
          .get("/api/residentes")
          .query({ nombre: " valen ", apellido: " RÍOS ", dni: "42999888", page: "1", limit: "5", order: "desc" })
          .expect(200);

        expect(res.body.success).toBe(true);
        expect(res.body.data.data).toHaveLength(1);
        expect(res.body.data.data[0].personaId).toBe(creado.body.data.personaId);
        expect(res.body.data.meta).toEqual({
          page: 1,
          limit: 5,
          total: 1,
          totalPages: 1,
        });
      } finally {
        await request(app).delete(`/api/residentes/${creado.body.data.personaId}`);
      }
    });

    it("ordena por personaId descendente y respeta page y limit", async () => {
      const res = await request(app)
        .get("/api/residentes")
        .query({ page: "1", limit: "2", order: "desc" })
        .expect(200);

      const idsEsperados = [...residentes.map((r) => r.persona_id)].sort((a, b) => b - a).slice(0, 2);
      expect(res.body.data.data.map((r: { personaId: number }) => r.personaId)).toEqual(idsEsperados);
      expect(res.body.data.meta).toEqual({
        page: 1,
        limit: 2,
        total: residentes.length,
        totalPages: Math.ceil(residentes.length / 2),
      });
    });

    it.each([
      { page: "0" },
      { page: "-2" },
      { page: "abc" },
      { limit: "0" },
      { limit: "101" },
      { order: "random" },
    ])("rechaza parámetros de consulta inválidos %j con INVALID_QUERY", async (query) => {
      const res = await request(app).get("/api/residentes").query(query).expect(400);
      expect(res.body).toMatchObject({ success: false, error: { code: "INVALID_QUERY" } });
    });
  });

  it("crea, actualiza y elimina manteniendo el formato compartido", async () => {
    const creado = await request(app).post("/api/residentes").send(datos).expect(201);
    const id = creado.body.data.personaId;
    expect(id).toBeGreaterThan(Math.max(...personas.map(({ id }) => id)));
    expect(creado.body.data).toMatchObject(datos);
    const actualizado = await request(app).put(`/api/residentes/${id}`).send({ telefono: "123" }).expect(200);
    expect(actualizado.body.data).toMatchObject({ ...datos, personaId: id, telefono: "123" });
    const eliminado = await request(app).delete(`/api/residentes/${id}`).expect(200);
    expect(eliminado.body).toEqual({
      success: true, data: { message: "Residente eliminado correctamente." },
    });
    await request(app).get(`/api/residentes/${id}`).expect(404);
  });

  describe.each(["get", "put", "delete"] as const)("%s /api/residentes/:id", (metodo) => {
    it.each(["0", "-1", "1.5", "1abc", "abc", "9007199254740992", "1e0", "0x1", "+1", " 1 "])(
      "rechaza el ID inválido %s con INVALID_ID", async (id) => {
        const respuesta = await request(app)[metodo](`/api/residentes/${encodeURIComponent(id)}`).send({}).expect(400);
        expect(respuesta.body).toMatchObject({ success: false, error: { code: "INVALID_ID" } });
        expect(respuesta.body).not.toHaveProperty("data");
      }
    );

    it("devuelve NOT_FOUND para un ID válido inexistente", async () => {
      const respuesta = await request(app)[metodo]("/api/residentes/9007199254740991").send({}).expect(404);
      expect(respuesta.body).toEqual({
        success: false, error: { code: "NOT_FOUND", message: "Residente no encontrado" },
      });
    });
  });

  describe.each(["post", "put"] as const)("validación de %s", (metodo) => {
    it.each([[], { nombre: " " }, { dni: 123 }, { telefono: null }, { email: {} }])(
      "rechaza el cuerpo inválido %j", async (body) => {
        const respuesta = await request(app)[metodo](metodo === "post" ? "/api/residentes" : "/api/residentes/1")
          .set("Content-Type", "application/json").send(JSON.stringify(body)).expect(400);
        expect(respuesta.body).toMatchObject({ success: false, error: { code: "VALIDATION_ERROR" } });
        expect(respuesta.body).not.toHaveProperty("data");
      }
    );
  });

  it("no expone detalles internos ante un fallo inesperado", async () => {
    vi.spyOn(ResidenteService.prototype, "obtenerTodos").mockRejectedValue(new Error("dato privado"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const respuesta = await request(app).get("/api/residentes").expect(500);
    expect(respuesta.body).toEqual({
      success: false,
      error: { code: "INTERNAL_SERVER_ERROR", message: "Error interno del servidor" },
    });
  });
});