import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import app from "../../../src/app";
import consorcios from "../../../src/mocks/consorcio.json";
import { consorcioRepository } from "../../../src/routes/consorcio.routes";

describe("GET /api/consorcios", () => {
  beforeEach(() => consorcioRepository.reset());

  it("devuelve el listado paginado con formato unificado", async () => {
    const response = await request(app)
      .get("/api/consorcios")
      .expect(200)
      .expect("Content-Type", /json/);

    expect(response.body).toEqual({
      success: true,
      data: {
        data: consorcios,
        meta: { page: 1, limit: 10, total: 2, totalPages: 1 },
      },
    });
  });

  it("procesa filtros, ordenamiento y paginación", async () => {
    const response = await request(app)
      .get("/api/consorcios")
      .query({
        ciudad: "buenos",
        sortBy: "numero",
        order: "desc",
        page: 1,
        limit: 1,
      })
      .expect(200);

    expect(response.body.data).toEqual({
      data: [consorcios[0]],
      meta: { page: 1, limit: 1, total: 2, totalPages: 2 },
    });
  });

  it.each([
    ["page", { page: "0" }],
    ["sortBy", { sortBy: "ciudad" }],
    ["order", { order: "random" }],
    ["nombre repetido", { "nombre[]": ["torre"] }],
  ])("rechaza el parámetro %s inválido", async (_caso, query) => {
    const response = await request(app)
      .get("/api/consorcios")
      .query(query)
      .expect(400);

    expect(response.body).toEqual({
      success: false,
      error: {
        code: "INVALID_QUERY",
        message: expect.any(String),
      },
    });
  });
});

describe("GET /api/consorcios/:id", () => {
  beforeEach(() => consorcioRepository.reset());

  it("devuelve el consorcio solicitado", async () => {
    const response = await request(app).get("/api/consorcios/1").expect(200);

    expect(response.body).toEqual({ success: true, data: consorcios[0] });
  });

  it("devuelve 404 para un consorcio inexistente", async () => {
    const response = await request(app).get("/api/consorcios/999").expect(404);

    expect(response.body).toEqual({
      success: false,
      error: { code: "NOT_FOUND", message: "Consorcio no encontrado" },
    });
  });

  it("devuelve 400 para un ID inválido", async () => {
    const response = await request(app).get("/api/consorcios/abc").expect(400);

    expect(response.body).toEqual({
      success: false,
      error: {
        code: "INVALID_ID",
        message: "El ID debe ser un entero seguro positivo",
      },
    });
  });
});

describe("escritura de /api/consorcios", () => {
  const datos = {
    nombre: "Torre Norte",
    calle: "Mitre",
    numero: 500,
    ciudad: "Rosario",
  };

  beforeEach(() => consorcioRepository.reset());
  afterEach(() => vi.restoreAllMocks());

  it("crea un consorcio y permite consultarlo por ID y en el listado", async () => {
    const alta = await request(app).post("/api/consorcios").send(datos).expect(201);
    const esperado = { id: expect.any(Number), ...datos };

    expect(alta.body).toEqual({ success: true, data: esperado });
    const detalle = await request(app).get(`/api/consorcios/${alta.body.data.id}`).expect(200);
    expect(detalle.body).toEqual(alta.body);
    const listado = await request(app).get("/api/consorcios").query({ nombre: datos.nombre }).expect(200);
    expect(listado.body.data).toEqual({
      data: [alta.body.data],
      meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
    });
  });

  it.each([1, 9999])("POST acepta el número de domicilio %s", async (numero) => {
    const respuesta = await request(app)
      .post("/api/consorcios")
      .send({ ...datos, numero })
      .expect(201);

    expect(respuesta.body.data.numero).toBe(numero);
  });

  it("PUT reemplaza todos los campos editables y conserva el ID", async () => {
    const respuesta = await request(app).put("/api/consorcios/1").send(datos).expect(200);

    expect(respuesta.body).toEqual({ success: true, data: { id: 1, ...datos } });
    const detalle = await request(app).get("/api/consorcios/1").expect(200);
    expect(detalle.body).toEqual(respuesta.body);
    const listado = await request(app).get("/api/consorcios").query({ nombre: datos.nombre }).expect(200);
    expect(listado.body.data.data).toEqual([{ id: 1, ...datos }]);
  });

  it.each([1, 9999])("PUT acepta el número de domicilio %s", async (numero) => {
    const respuesta = await request(app)
      .put("/api/consorcios/1")
      .send({ ...datos, numero })
      .expect(200);

    expect(respuesta.body.data.numero).toBe(numero);
  });

  it.each(["nombre", "calle", "numero", "ciudad"] as const)(
    "PUT rechaza la ausencia de %s sin modificar el consorcio",
    async (campo) => {
      const incompletos: Partial<typeof datos> = { ...datos };
      delete incompletos[campo];

      const respuesta = await request(app).put("/api/consorcios/1").send(incompletos).expect(400);

      expect(respuesta.body).toMatchObject({ success: false, error: { code: "VALIDATION_ERROR" } });
      await expect(consorcioRepository.findById(1)).resolves.toEqual(consorcios[0]);
    },
  );

  it.each([
    { nombre: "Torre Actualizada" },
    { calle: "San Martin" },
    { numero: 123 },
    { ciudad: "Cordoba" },
  ])("PATCH modifica solo los campos enviados: %j", async (cambios) => {
    const respuesta = await request(app).patch("/api/consorcios/1").send(cambios).expect(200);

    expect(respuesta.body).toEqual({ success: true, data: { ...consorcios[0], ...cambios } });
    const detalle = await request(app).get("/api/consorcios/1").expect(200);
    expect(detalle.body).toEqual(respuesta.body);
  });

  it.each([1, 9999])("PATCH acepta el número de domicilio %s", async (numero) => {
    const respuesta = await request(app)
      .patch("/api/consorcios/1")
      .send({ numero })
      .expect(200);

    expect(respuesta.body.data.numero).toBe(numero);
  });

  it("PATCH conserva las modificaciones de peticiones anteriores y normaliza textos", async () => {
    await request(app).patch("/api/consorcios/1").send({ nombre: "  Torre Actualizada  " }).expect(200);
    await request(app).patch("/api/consorcios/1").send({ numero: 123 }).expect(200);

    const listado = await request(app).get("/api/consorcios").query({ nombre: "Torre Actualizada" }).expect(200);
    expect(listado.body.data.data).toEqual([
      { ...consorcios[0], nombre: "Torre Actualizada", numero: 123 },
    ]);
  });

  it("PATCH rechaza un objeto vacío", async () => {
    const respuesta = await request(app).patch("/api/consorcios/1").send({}).expect(400);

    expect(respuesta.body).toMatchObject({ success: false, error: { code: "VALIDATION_ERROR" } });
    await expect(consorcioRepository.findById(1)).resolves.toEqual(consorcios[0]);
  });

  describe.each(["put", "patch"] as const)("validaciones de %s", (metodo) => {
    it.each([
      { caso: "nombre vacío", cambios: { nombre: "   " } },
      { caso: "calle vacía", cambios: { calle: "" } },
      { caso: "ciudad vacía", cambios: { ciudad: "" } },
      { caso: "número como texto", cambios: { numero: "500" } },
      { caso: "valor nulo", cambios: { nombre: null } },
      { caso: "ID en el cuerpo", cambios: { id: 99 } },
      { caso: "campo desconocido", cambios: { otro: "valor" } },
    ])("rechaza $caso sin cambiar datos", async ({ cambios }) => {
      const respuesta = await request(app)[metodo]("/api/consorcios/1")
        .send({ ...datos, ...cambios })
        .expect(400);

      expect(respuesta.body).toMatchObject({ success: false, error: { code: "VALIDATION_ERROR" } });
      await expect(consorcioRepository.findById(1)).resolves.toEqual(consorcios[0]);
    });

    it.each([
      { caso: "cero", numero: 0 },
      { caso: "un negativo", numero: -1 },
      { caso: "un decimal", numero: 1.5 },
      { caso: "un valor superior a 9999", numero: 10000 },
    ])("rechaza el número de domicilio $caso sin cambiar datos", async ({ numero }) => {
      const respuesta = await request(app)[metodo]("/api/consorcios/1")
        .send({ ...datos, numero })
        .expect(400);

      expect(respuesta.body).toMatchObject({ success: false, error: { code: "VALIDATION_ERROR" } });
      await expect(consorcioRepository.findById(1)).resolves.toEqual(consorcios[0]);
    });
  });

  it.each([
    { caso: "cero", numero: 0 },
    { caso: "un negativo", numero: -1 },
    { caso: "un decimal", numero: 1.5 },
    { caso: "un valor superior a 9999", numero: 10000 },
  ])("POST rechaza el número de domicilio $caso sin agregar registros", async ({ numero }) => {
    const respuesta = await request(app)
      .post("/api/consorcios")
      .send({ ...datos, numero })
      .expect(400);

    expect(respuesta.body).toMatchObject({ success: false, error: { code: "VALIDATION_ERROR" } });
    await expect(consorcioRepository.findAll()).resolves.toMatchObject({ data: consorcios });
  });

  describe.each(["put", "patch", "delete"] as const)("errores de %s", (metodo) => {
    it.each(["abc", "0", "-1", "1.5", "9007199254740992"])("rechaza el ID inválido %s", async (id) => {
      const peticion = request(app)[metodo](`/api/consorcios/${id}`);
      const respuesta = await (metodo === "delete" ? peticion : peticion.send(datos)).expect(400);

      expect(respuesta.body).toEqual({
        success: false,
        error: { code: "INVALID_ID", message: "El ID debe ser un entero seguro positivo" },
      });
      await expect(consorcioRepository.findById(1)).resolves.toEqual(consorcios[0]);
    });

    it("devuelve 404 cuando el consorcio no existe", async () => {
      const peticion = request(app)[metodo]("/api/consorcios/999");
      const respuesta = await (metodo === "delete" ? peticion : peticion.send(datos)).expect(404);

      expect(respuesta.body).toEqual({
        success: false,
        error: { code: "NOT_FOUND", message: "Consorcio no encontrado" },
      });
    });

    it("propaga fallos del repositorio al middleware de errores", async () => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      vi.spyOn(consorcioRepository, metodo === "delete" ? "delete" : "update")
        .mockRejectedValueOnce(new Error("Fallo del repositorio"));

      const peticion = request(app)[metodo]("/api/consorcios/1");
      const respuesta = await (metodo === "delete" ? peticion : peticion.send(datos)).expect(500);

      expect(respuesta.body).toEqual({
        success: false,
        error: { code: "INTERNAL_SERVER_ERROR", message: "Error interno del servidor" },
      });
      await expect(consorcioRepository.findById(1)).resolves.toEqual(consorcios[0]);
    });
  });

  it("DELETE confirma la baja con data y las consultas reflejan la eliminación", async () => {
    const alta = await request(app).post("/api/consorcios").send(datos).expect(201);
    const url = `/api/consorcios/${alta.body.data.id}`;
    const respuesta = await request(app).delete(url).expect(200);

    expect(respuesta.body).toEqual({ success: true, data: { mensaje: "Consorcio eliminado" } });
    await request(app).get(url).expect(404);
    await request(app).delete(url).expect(404);
    const listado = await request(app).get("/api/consorcios").expect(200);
    expect(listado.body.data).toEqual({
      data: consorcios,
      meta: { page: 1, limit: 10, total: 2, totalPages: 1 },
    });
  });
});
