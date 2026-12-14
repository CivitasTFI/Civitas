import type { Express } from "express";
import request from "supertest";
import { expect } from "vitest";
import unidades from "../../../src/mocks/unidad-funcional.json";

export async function comprobarListadoInicial(app: Express) {
  const listado = await request(app).get("/api/unidades").expect(200);

  expect(listado.body).toEqual({
    success: true,
    data: {
      data: unidades,
      meta: { page: 1, limit: 10, total: unidades.length, totalPages: 1 },
    },
  });
}

export async function comprobarRechazoSinCambios(app: Express) {
  await comprobarListadoInicial(app);

  const datosAlta = { piso_dpto: "PB D", consorcio_id: 2 };
  const primerId = Math.max(...unidades.map((unidad) => unidad.id)) + 1;
  const alta = await request(app).post("/api/unidades").send(datosAlta).expect(201);

  expect(alta.body).toEqual({ success: true, data: { id: primerId, ...datosAlta } });
}
