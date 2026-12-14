import { describe, expect, it } from "vitest";
import request from "supertest";
import app from "../../../src/app";
import profesionales from "../../../src/mocks/profesional.json";

describe("GET /api/profesionales", () => {
  it("responde 200 con data paginada y meta", async () => {
    const res = await request(app).get("/api/profesionales").query({
      page: 1,
      limit: 10,
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty("data");
    expect(res.body.data).toHaveProperty("meta");
    expect(Array.isArray(res.body.data.data)).toBe(true);
    expect(res.body.data.meta).toMatchObject({
      page: 1,
      limit: 10,
      total: expect.any(Number),
      totalPages: expect.any(Number),
    });
  });

  it("devuelve al menos un profesional mock con campos esperados", async () => {
    const res = await request(app).get("/api/profesionales");

    expect(res.status).toBe(200);
    const rows = res.body.data.data as unknown[];
    expect(rows.length).toBeGreaterThan(0);
    const first = rows[0] as Record<string, unknown>;
    expect(first).toMatchObject({
      id: expect.any(Number),
      nombre: expect.any(String),
      apellido: expect.any(String),
      especialidad: expect.any(String),
    });
  });

  it.each([
    { caso: "ambos parámetros ausentes", query: {}, page: 1, limit: 10 },
    { caso: "solo page ausente", query: { limit: "1" }, page: 1, limit: 1 },
    { caso: "solo limit ausente", query: { page: "2" }, page: 2, limit: 10 },
    { caso: "ceros iniciales", query: { page: "01", limit: "010" }, page: 1, limit: 10 },
    { caso: "el límite máximo", query: { limit: "100" }, page: 1, limit: 100 },
  ])("acepta $caso y conserva los metadatos correctos", async ({ query, page, limit }) => {
    const response = await request(app).get("/api/profesionales").query(query).expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data.meta).toEqual({
      page,
      limit,
      total: profesionales.length,
      totalPages: Math.ceil(profesionales.length / limit),
    });
  });

  it("devuelve una página vacía fuera del listado sin perder el total", async () => {
    const response = await request(app)
      .get("/api/profesionales")
      .query({ page: profesionales.length + 1, limit: 1 })
      .expect(200);

    expect(response.body).toEqual({
      success: true,
      data: {
        data: [],
        meta: {
          page: profesionales.length + 1,
          limit: 1,
          total: profesionales.length,
          totalPages: profesionales.length,
        },
      },
    });
  });

  describe.each(["page", "limit"] as const)("validación de %s", (parametro) => {
    it.each(["", " ", "0", "-1", "1.5", "abc", "1e2", "0x10", "Infinity", "NaN", "9007199254740992", "+1", "1 "])(
      "rechaza el valor inválido '%s' sin reemplazarlo por un valor predeterminado",
      async (valor) => {
        const response = await request(app)
          .get("/api/profesionales")
          .query({ [parametro]: valor })
          .expect(400)
          .expect("Content-Type", /json/);

        expect(response.body).toEqual({
          success: false,
          error: {
            code: "INVALID_QUERY",
            message: `El parámetro ${parametro} debe ser un entero seguro positivo`,
          },
        });
      },
    );

    it.each([
      { caso: "valores repetidos", consulta: `${parametro}=1&${parametro}=2` },
      { caso: "un array", consulta: `${parametro}[]=1` },
      { caso: "un objeto", consulta: `${parametro}[valor]=1` },
      { caso: "un valor válido junto a un array", consulta: `${parametro}=1&${parametro}[]=2` },
    ])("rechaza $caso", async ({ consulta }) => {
      const response = await request(app)
        .get(`/api/profesionales?${consulta}`)
        .expect(400)
        .expect("Content-Type", /json/);

      expect(response.body).toEqual({
        success: false,
        error: {
          code: "INVALID_QUERY",
          message: `El parámetro ${parametro} debe tener un único valor de texto`,
        },
      });
    });
  });

  it("filtra por nombre, apellido, especialidad y matrícula", async () => {
    const porNombre = await request(app).get("/api/profesionales").query({ nombre: "Ana" }).expect(200);
    expect(porNombre.body.data.meta.total).toBe(1);
    expect(porNombre.body.data.data[0]).toMatchObject({ id: 5, nombre: "Ana" });

    const porApellido = await request(app).get("/api/profesionales").query({ apellido: "lópez" }).expect(200);
    expect(porApellido.body.data.meta.total).toBe(1);

    const porEspecialidad = await request(app)
      .get("/api/profesionales")
      .query({ especialidad: "plom" })
      .expect(200);
    expect(porEspecialidad.body.data.meta.total).toBe(1);

    const porMatricula = await request(app).get("/api/profesionales").query({ matricula: "789" }).expect(200);
    expect(porMatricula.body.data.meta.total).toBe(1);
    expect(porMatricula.body.data.data[0]).toMatchObject({ matricula: "789012" });

    const sinCoincidencias = await request(app)
      .get("/api/profesionales")
      .query({ nombre: "zzz" })
      .expect(200);
    expect(sinCoincidencias.body.data.data).toEqual([]);
    expect(sinCoincidencias.body.data.meta.total).toBe(0);
  });

  it.each([
    { order: "asc" as const },
    { order: "desc" as const },
  ])("ordena por id con order=$order", async ({ order }) => {
    const response = await request(app)
      .get("/api/profesionales")
      .query({ sortBy: "id", order })
      .expect(200);

    expect(response.body.data.data).toHaveLength(profesionales.length);
    const ids = (response.body.data.data as { id: number }[]).map((fila) => fila.id);
    const esperado = [...ids].sort((a, b) => (order === "asc" ? a - b : b - a));
    expect(ids).toEqual(esperado);
  });

  it.each([
    { caso: "sortBy inválido", query: { sortBy: "matricula" } },
    { caso: "order inválido", query: { order: "random" } },
  ])("rechaza $caso", async ({ query }) => {
    const response = await request(app).get("/api/profesionales").query(query).expect(400);
    expect(response.body.error?.code).toBe("INVALID_QUERY");
  });

  it("rechaza un límite mayor a 100 sin recortarlo silenciosamente", async () => {
    const response = await request(app)
      .get("/api/profesionales")
      .query({ limit: 101 })
      .expect(400)
      .expect("Content-Type", /json/);

    expect(response.body).toEqual({
      success: false,
      error: { code: "INVALID_QUERY", message: "El parámetro limit no debe superar 100" },
    });
  });
});

describe("GET /api/profesionales/:id", () => {
  it("responde 200 con un profesional existente (mock persona_id 5)", async () => {
    const res = await request(app).get("/api/profesionales/5");

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toMatchObject({
      id: 5,
      especialidad: "Plomería",
    });
  });

  it("responde 404 cuando no existe el id", async () => {
    const res = await request(app).get("/api/profesionales/99999");

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toMatchObject({
      code: "NOT_FOUND",
      message: "Profesional no encontrado",
    });
  });
});

const datosNuevo = {
  nombre: "Lucas",
  apellido: "Méndez",
  dni: "40111222",
  email: "lucas.prof@example.com",
  matricula: "990011",
  especialidad: "Gasista",
};

describe("Escritura en /api/profesionales", () => {
  it("crea, reemplaza, actualiza parcialmente y elimina en memoria", async () => {
    const creado = await request(app).post("/api/profesionales").send(datosNuevo).expect(201);
    const id = creado.body.data.id as number;
    expect(creado.body.data).toMatchObject(datosNuevo);
    expect(id).toBeGreaterThan(5);

    const reemplazo = await request(app)
      .put(`/api/profesionales/${id}`)
      .send({ ...datosNuevo, especialidad: "Electricidad", telefono: "2914000000" })
      .expect(200);
    expect(reemplazo.body.data.especialidad).toBe("Electricidad");

    const parcial = await request(app)
      .patch(`/api/profesionales/${id}`)
      .send({ matricula: "990012" })
      .expect(200);
    expect(parcial.body.data.matricula).toBe("990012");
    expect(parcial.body.data.especialidad).toBe("Electricidad");

    await request(app).get(`/api/profesionales/${id}`).expect(200);

    const eliminado = await request(app).delete(`/api/profesionales/${id}`).expect(200);
    expect(eliminado.body).toEqual({
      success: true,
      data: { message: "Profesional eliminado correctamente." },
    });

    await request(app).get(`/api/profesionales/${id}`).expect(404);

    const listado = await request(app).get("/api/profesionales").expect(200);
    expect(listado.body.data.meta.total).toBe(profesionales.length);
  });

  describe.each(["get", "put", "patch", "delete"] as const)("%s /api/profesionales/:id", (metodo) => {
    const cuerpo =
      metodo === "put"
        ? datosNuevo
        : metodo === "patch"
          ? { especialidad: "Gasista" }
          : {};

    it.each(["0", "-1", "1.5", "abc", "9007199254740992"])(
      "rechaza el ID inválido %s con INVALID_ID",
      async (id) => {
        const respuesta = await request(app)[metodo](`/api/profesionales/${encodeURIComponent(id)}`)
          .send(cuerpo)
          .expect(400);
        expect(respuesta.body).toMatchObject({ success: false, error: { code: "INVALID_ID" } });
      },
    );

    it("devuelve NOT_FOUND para un ID válido inexistente", async () => {
      const respuesta = await request(app)[metodo]("/api/profesionales/99999").send(cuerpo).expect(404);
      expect(respuesta.body.error?.code).toBe("NOT_FOUND");
    });
  });

  describe.each(["post", "put", "patch"] as const)("validación de %s", (metodo) => {
    it.each([
      {},
      { nombre: " " },
      { matricula: "" },
      { email: 123 },
    ])("rechaza el cuerpo inválido %j", async (body) => {
      const ruta = metodo === "post" ? "/api/profesionales" : "/api/profesionales/5";
      const respuesta = await request(app)[metodo](ruta).send(body).expect(400);
      expect(respuesta.body).toMatchObject({ success: false, error: { code: "VALIDATION_ERROR" } });
    });
  });

  it("rechaza PATCH sin campos con VALIDATION_ERROR", async () => {
    const respuesta = await request(app).patch("/api/profesionales/5").send({}).expect(400);
    expect(respuesta.body.error?.code).toBe("VALIDATION_ERROR");
  });
});
