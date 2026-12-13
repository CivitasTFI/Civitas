import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import app from "../../../src/app";
import reclamos from "../../../src/mocks/reclamo.json";
import { reclamoRepository } from "../../../src/routes/reclamo.routes";

describe("GET /api/reclamos", () => {
    beforeEach(() => reclamoRepository.reset());

    it("devuelve el listado paginado con formato unificado", async () => {
        const response = await request(app)
            .get("/api/reclamos")
            .expect(200)
            .expect("Content-Type", /json/);

        expect(response.body).toEqual({
            success: true,
            data: {
                data: reclamos,
                meta: {
                    page: 1,
                    limit: 10,
                    total: 2,
                    totalPages: 1
                }
            }
        });
    });

    it("procesa filtros, ordenamiento y paginación", async () => {
        const response = await request(app)
            .get("/api/reclamos")
            .query({
                titulo: "ascensor",
                estado: "Abierto",
                tipo_reclamo: "Mantenimiento",
                consorcio_id: 1,
                unidad_funcional_id: 2,
                sortBy: "id",
                order: "desc",
                page: 1,
                limit: 1
            })
            .expect(200);

        expect(response.body.data).toEqual({
            data: [reclamos[1]],
            meta: {
                page: 1,
                limit: 1,
                total: 1,
                totalPages: 1
            }
        });
    });

    it("filtra por fecha de creación", async () => {
        const response = await request(app)
            .get("/api/reclamos")
            .query({
                fecha_desde: "2026-10-18"
            })
            .expect(200);

        expect(response.body.data.data).toEqual([reclamos[1]]);
    });

    it("devuelve una lista vacía cuando no hay coincidencias", async () => {
        const response = await request(app)
            .get("/api/reclamos")
            .query({ titulo: "reclamo inexistente" })
            .expect(200);

        expect(response.body.data).toEqual({
            data: [],
            meta: {
                page: 1,
                limit: 10,
                total: 0,
                totalPages: 0
            }
        });
    });

    it.each([
        ["page", { page: "0" }],
        ["limit", { limit: "-1" }],
        ["sortBy", { sortBy: "titulo" }],
        ["order", { order: "random" }],
        ["estado", { estado: "Pendiente" }],
        ["tipo_reclamo", { tipo_reclamo: "Otro" }],
        ["fecha_desde", { fecha_desde: "fecha-invalida" }],
        ["unidad_funcional_id", { unidad_funcional_id: "abc" }],
        ["parámetro repetido", { "titulo[]": ["ascensor"] }]
    ])("rechaza el parámetro %s inválido", async (_caso, query) => {
        const response = await request(app)
            .get("/api/reclamos")
            .query(query)
            .expect(400);

        expect(response.body).toEqual({
            success: false,
            error: {
                code: "INVALID_QUERY",
                message: expect.any(String)
            }
        });
    });
});

describe("GET /api/reclamos/:id", () => {
    beforeEach(() => reclamoRepository.reset());

    it("devuelve el reclamo solicitado", async () => {
        const response = await request(app)
            .get("/api/reclamos/1")
            .expect(200);

        expect(response.body).toEqual({
            success: true,
            data: reclamos[0]
        });
    });

    it("devuelve 404 para un reclamo inexistente", async () => {
        const response = await request(app)
            .get("/api/reclamos/999")
            .expect(404);

        expect(response.body).toEqual({
            success: false,
            error: {
                code: "NOT_FOUND",
                message: "Reclamo no encontrado"
            }
        });
    });

    it.each(["abc", "0", "-1", "1.5", "9007199254740992"])(
        "devuelve 400 para un ID inválido: %s",
        async (id) => {
            const response = await request(app)
                .get(`/api/reclamos/${id}`)
                .expect(400);

            expect(response.body).toEqual({
                success: false,
                error: {
                    code: "INVALID_ID",
                    message: "El ID debe ser un entero seguro positivo"
                }
            });
        }
    );
});

describe("POST /api/reclamos", () => {
    beforeEach(() => reclamoRepository.reset());

    it("crea un nuevo reclamo", async () => {
           
         const nuevoReclamo = {
            titulo: "Fuga de agua",
            descripcion: "Hay una pérdida en el baño",
            estado: "Abierto",
            consorcio_id: 1,
            unidad_funcional_id: 1,
            tipo_reclamo: "Mantenimiento",
        };

        const response = await request(app)
            .post("/api/reclamos")
            .send(nuevoReclamo)
            .expect(201);

        expect(response.body.success).toBe(true);
        expect(response.body.data).toMatchObject({
            titulo: nuevoReclamo.titulo,
            descripcion: nuevoReclamo.descripcion,
            estado: nuevoReclamo.estado,
            consorcio_id: 1,
            unidad_funcional_id: nuevoReclamo.unidad_funcional_id,
            tipo_reclamo: nuevoReclamo.tipo_reclamo
        });
        expect(response.body.data.id).toBeDefined();
        expect(response.body.data.fecha_creacion.slice(0, 10))
            .toBe(new Date().toISOString().slice(0,10));
    }); 

    it("permite consultar mediante GET un reclamo recién creado", async () => {
        const nuevoReclamo = {
            titulo: "Fuga de agua",
            descripcion: "Hay una pérdida en el baño",
            estado: "Abierto",
            consorcio_id: 1,
            unidad_funcional_id: 1,
            tipo_reclamo: "Mantenimiento",
        };

        const creado = await request(app)
            .post("/api/reclamos")
            .send(nuevoReclamo)
            .expect(201);

        const consulta = await request(app)
            .get(`/api/reclamos/${creado.body.data.id}`)
            .expect(200);

        expect(consulta.body.data).toMatchObject(nuevoReclamo);
        expect(consulta.body.data.id).toBe(creado.body.data.id);
    });

    it("rechaza un body inválido", async () => {
        const response = await request(app)
            .post("/api/reclamos")
            .send({})
            .expect(400);

        expect(response.body.success).toBe(false);
    });

    it("rechaza el alta sin consorcio_id", async () => {
        const response = await request(app)
            .post("/api/reclamos")
            .send({
                titulo: "Pintura del SUM",
                descripcion: "Las paredes del SUM necesitan mantenimiento.",
                estado: "Abierto",
                tipo_reclamo: "Mantenimiento",
            })
            .expect(400);

        expect(response.body).toMatchObject({
            success: false,
            error: { code: "VALIDATION_ERROR" },
        });
    });

    it.each([
        { caso: "con unidad omitida", incluirUnidad: false },
        { caso: "con unidad nula", incluirUnidad: true },
    ])("crea un reclamo general $caso", async ({ incluirUnidad }) => {
        const nuevoReclamo: Record<string, unknown> = {
            titulo: "Pintura del SUM",
            descripcion: "Las paredes del SUM necesitan mantenimiento.",
            estado: "Abierto",
            consorcio_id: 1,
            tipo_reclamo: "Mantenimiento",
        };
        if (incluirUnidad) nuevoReclamo.unidad_funcional_id = null;

        const response = await request(app)
            .post("/api/reclamos")
            .send(nuevoReclamo)
            .expect(201);

        expect(response.body.data).toMatchObject({
            titulo: nuevoReclamo.titulo,
            consorcio_id: 1,
        });
        if (incluirUnidad) {
            expect(response.body.data.unidad_funcional_id).toBeNull();
        } else {
            expect(response.body.data).not.toHaveProperty("unidad_funcional_id");
        }
    });

    it("devuelve 404 para un consorcio inexistente", async () => {
        const response = await request(app)
            .post("/api/reclamos")
            .send({
                titulo: "Pintura del SUM",
                descripcion: "Las paredes del SUM necesitan mantenimiento.",
                estado: "Abierto",
                consorcio_id: 999999,
                tipo_reclamo: "Mantenimiento",
            })
            .expect(404);

        expect(response.body).toMatchObject({
            success: false,
            error: { code: "NOT_FOUND", message: "Consorcio no encontrado" },
        });
    });

    it("rechaza una unidad que pertenece a otro consorcio", async () => {
        const response = await request(app)
            .post("/api/reclamos")
            .send({
                titulo: "Mantenimiento de unidad",
                descripcion: "Revisar una instalacion de la unidad funcional.",
                estado: "Abierto",
                consorcio_id: 1,
                unidad_funcional_id: 3,
                tipo_reclamo: "Mantenimiento",
            })
            .expect(400);

        expect(response.body).toMatchObject({
            success: false,
            error: {
                code: "INVALID_RELATION",
                message: "La unidad funcional no pertenece al consorcio indicado",
            },
        });
    });

    it("rechaza el alta con una unidad inexistente y conserva el listado", async () => {
        const response = await request(app)
            .post("/api/reclamos")
            .send({
                titulo: "Fuga de agua",
                descripcion: "Hay una pérdida en el baño",
                estado: "Abierto",
                consorcio_id: 1,
                unidad_funcional_id: 999,
                tipo_reclamo: "Mantenimiento",
            })
            .expect(404);

        expect(response.body).toEqual({
            success: false,
            error: { code: "NOT_FOUND", message: "Unidad funcional no encontrada" },
        });
        const listado = await request(app).get("/api/reclamos").expect(200);
        expect(listado.body.data.meta.total).toBe(reclamos.length);
    });
});

describe("PATCH /api/reclamos/:id", () => {
    beforeEach(() => reclamoRepository.reset());

    it("acepta todos los campos editables en una actualización", async () => {
        const cambios = {
            titulo: "Ascensor arreglado",
            descripcion: "El ascensor ya funciona correctamente",
            estado: "Resuelto",
            consorcio_id: 1,
            unidad_funcional_id: 1,
            tipo_reclamo: "Mantenimiento",
            presupuesto_id: 2,
        };

        const response = await request(app)
            .patch("/api/reclamos/1")
            .send(cambios)
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.data).toMatchObject(cambios);
        expect(response.body.data.id).toBe(1);
    });

    it("actualiza parcialmente un reclamo existente", async () => {
        const cambios = {
            titulo: "Nuevo título"
        };

        const response = await request(app)
            .patch("/api/reclamos/1")
            .send(cambios)
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.data.titulo).toBe("Nuevo título");
        expect(response.body.data.id).toBe(1);
    });

    it("conserva los campos que no fueron modificados", async () => {
        const reclamoOriginal = await request(app)
            .get("/api/reclamos/1");

        const response = await request(app)
            .patch("/api/reclamos/1")
            .send({
                titulo: "Título modificado"
            })
            .expect(200);

        expect(response.body.data.descripcion)
            .toBe(reclamoOriginal.body.data.descripcion);

        expect(response.body.data.estado)
            .toBe(reclamoOriginal.body.data.estado);
        expect(response.body.data.presupuesto_id)
            .toBe(reclamoOriginal.body.data.presupuesto_id);
    });

    it("quita la asignación del presupuesto con null y refleja el cambio en GET", async () => {
        const response = await request(app)
            .patch("/api/reclamos/1")
            .send({ presupuesto_id: null })
            .expect(200);

        expect(response.body.data.presupuesto_id).toBeNull();

        const consulta = await request(app).get("/api/reclamos/1").expect(200);
        expect(consulta.body.data.presupuesto_id).toBeNull();
    });

    it("permite quitar la unidad funcional de un reclamo", async () => {
        const response = await request(app)
            .patch("/api/reclamos/1")
            .send({ unidad_funcional_id: null })
            .expect(200);

        expect(response.body.data.unidad_funcional_id).toBeNull();
        expect(response.body.data.consorcio_id).toBe(1);
    });

    it("rechaza un PATCH con body vacío", async () => {
        const response = await request(app)
            .patch("/api/reclamos/1")
            .send({})
            .expect(400);

        expect(response.body.success).toBe(false);
    });

    it("rechaza cambiar a una unidad inexistente y conserva la anterior", async () => {
        const response = await request(app)
            .patch("/api/reclamos/1")
            .send({ unidad_funcional_id: 999 })
            .expect(404);

        expect(response.body).toEqual({
            success: false,
            error: { code: "NOT_FOUND", message: "Unidad funcional no encontrada" },
        });
        const consulta = await request(app).get("/api/reclamos/1").expect(200);
        expect(consulta.body.data.unidad_funcional_id).toBe(reclamos[0].unidad_funcional_id);
    });

    it("devuelve 404 si el reclamo no existe", async () => {
        const response = await request(app)
            .patch("/api/reclamos/999")
            .send({
                titulo: "Prueba"
            })
            .expect(404);

        expect(response.body.error.code).toBe("NOT_FOUND");
    });

    it("conserva la fecha de creación original al actualizar", async () => {
        const original = await request(app)
            .get("/api/reclamos/1");

        const response = await request(app)
            .patch("/api/reclamos/1")
            .send({
                titulo: "Título modificado"
            })
            .expect(200);

        expect(response.body.data.fecha_creacion)
            .toBe(original.body.data.fecha_creacion);
    });

    it("permite consultar mediante GET un reclamo después de editarlo", async () => {
        await request(app)
            .patch("/api/reclamos/1")
            .send({
                titulo: "Título actualizado",
            })
            .expect(200);

        const consulta = await request(app)
            .get("/api/reclamos/1")
            .expect(200);

        expect(consulta.body.data.titulo).toBe("Título actualizado");
        expect(consulta.body.data.descripcion).toBe(reclamos[0].descripcion);
    });

    it.each(["abc", "0", "-1"])(
        "rechaza IDs inválidos: %s",
        async (id) => {
            await request(app)
                .patch(`/api/reclamos/${id}`)
                .send({
                    titulo: "Prueba"
                })
                .expect(400);
        }
    );
});

describe("Métodos de edición de Reclamos", () => {
    it("devuelve 404 ante un intento de reemplazo con PUT", async () => {
        const response = await request(app)
            .put("/api/reclamos/1")
            .send({
                titulo: "Nuevo título",
                descripcion: "Nueva descripción",
                estado: "Abierto",
                consorcio_id: 1,
                unidad_funcional_id: 1,
                tipo_reclamo: "Mantenimiento",
            })
            .expect(404);

        expect(response.body.error.code).toBe("NOT_FOUND");
    });
});

describe("DELETE /api/reclamos/:id", () => {
    beforeEach(() => reclamoRepository.reset());

    it("elimina un reclamo existente", async () => {
        const response = await request(app)
            .delete("/api/reclamos/1")
            .expect(200);

        expect(response.body).toMatchObject({
            success: true,
            data: {
                id: 1,
            },
        });
    });

    it("devuelve 404 si el reclamo no existe", async () => {
        const response = await request(app)
            .delete("/api/reclamos/999")
            .expect(404);

        expect(response.body).toEqual({
            success: false,
            error: {
                code: "NOT_FOUND",
                message: "Reclamo no encontrado"
            }
        });
    });

    it.each(["abc", "0", "-1"])(
        "rechaza IDs inválidos: %s",
        async (id) => {
            await request(app)
                .delete(`/api/reclamos/${id}`)
                .expect(400);
        }
    );
});

