// @vitest-environment node
import { describe, expect, it } from "vitest";
import { instalarMockHttpClient } from "../../utils/helpers-compartidos/mock-http-client";
import { ApiError } from "../../../src/services/http-client.service";
import {
  actualizarUnidad,
  crearUnidad,
  eliminarUnidad,
  listarUnidades,
  obtenerUnidad,
  reemplazarUnidad,
} from "../../../src/services/unidades-api.service";

const datos = { piso_dpto: ` ${"A".repeat(18)} `, consorcio_id: 2 };
const unidad = { id: 7, ...datos };
const listado = { data: [unidad], meta: { page: 1, limit: 10, total: 1, totalPages: 1 } };

const operacionesPorId = [
  { metodo: "GET", ejecutar: () => obtenerUnidad(7) },
  { metodo: "PUT", ejecutar: () => reemplazarUnidad(7, datos) },
  { metodo: "PATCH", ejecutar: () => actualizarUnidad(7, { piso_dpto: datos.piso_dpto }) },
  { metodo: "DELETE", ejecutar: () => eliminarUnidad(7) },
];

function simularRespuesta(data: unknown, status = 200) {
  instalarMockHttpClient(async () => Response.json({ success: true, data }, { status }));
}

async function comprobarRespuestaInvalida(resultado: Promise<unknown>, status = 200) {
  await expect(resultado).rejects.toBeInstanceOf(ApiError);
  await expect(resultado).rejects.toMatchObject({ status, code: "INVALID_RESPONSE" });
}

describe.each([
  ...operacionesPorId.map((operacion) => ({ ...operacion, status: 200 })),
  { metodo: "POST", ejecutar: () => crearUnidad(datos), status: 201 },
])("Respuesta de $metodo para una unidad funcional", ({ ejecutar, status }) => {
  it("conserva la unidad completa, incluido el texto original", async () => {
    const respuesta = { ...unidad, campoAdicional: "informativo" };
    simularRespuesta(respuesta, status);

    await expect(ejecutar()).resolves.toEqual(respuesta);
  });

  it.each([
    { caso: "nula", respuesta: null },
    { caso: "con solo el ID", respuesta: { id: unidad.id } },
  ])("rechaza una representación $caso", async ({ respuesta }) => {
    simularRespuesta(respuesta, status);

    await comprobarRespuestaInvalida(ejecutar(), status);
  });
});

it.each(operacionesPorId)("rechaza otra unidad en una respuesta $metodo", async ({ ejecutar }) => {
  simularRespuesta({ ...unidad, id: 12 });

  await comprobarRespuestaInvalida(ejecutar());
});

it.each([
  { caso: "un ID fuera del rango seguro", respuesta: { ...unidad, id: Number.MAX_SAFE_INTEGER + 1 } },
  { caso: "un ID cero", respuesta: { ...unidad, id: 0 } },
  { caso: "un consorcio como texto", respuesta: { ...unidad, consorcio_id: "2" } },
  { caso: "un consorcio no positivo", respuesta: { ...unidad, consorcio_id: -1 } },
  { caso: "un piso que no es texto", respuesta: { ...unidad, piso_dpto: 4 } },
  { caso: "un piso con solo espacios", respuesta: { ...unidad, piso_dpto: "   " } },
  { caso: "un piso de más de 20 caracteres", respuesta: { ...unidad, piso_dpto: "A".repeat(21) } },
])("rechaza una respuesta de alta con $caso", async ({ respuesta }) => {
  simularRespuesta(respuesta, 201);

  await comprobarRespuestaInvalida(crearUnidad(datos), 201);
});

describe("Respuesta paginada de unidades funcionales", () => {
  it.each([
    { caso: "un listado con registros", respuesta: listado },
    { caso: "una última página parcial", respuesta: { data: [unidad], meta: { page: 2, limit: 2, total: 3, totalPages: 2 } } },
    { caso: "una búsqueda sin coincidencias", respuesta: { data: [], meta: { page: 2, limit: 10, total: 0, totalPages: 0 } } },
    { caso: "una página fuera de rango", respuesta: { data: [], meta: { page: 3, limit: 2, total: 3, totalPages: 2 } } },
  ])("acepta $caso", async ({ respuesta }) => {
    simularRespuesta(respuesta);

    const { page, limit } = respuesta.meta;
    await expect(listarUnidades({ page, limit })).resolves.toEqual(respuesta);
  });

  it.each([
    { caso: "un resultado nulo", respuesta: null },
    { caso: "una colección nula", respuesta: { ...listado, data: null } },
    { caso: "un registro incompleto", respuesta: { ...listado, data: [{ id: unidad.id }] } },
    { caso: "metadatos ausentes", respuesta: { data: listado.data } },
    { caso: "una página cero", respuesta: { ...listado, meta: { ...listado.meta, page: 0 } } },
    { caso: "un límite como texto", respuesta: { ...listado, meta: { ...listado.meta, limit: "10" } } },
    { caso: "un total negativo", respuesta: { ...listado, meta: { ...listado.meta, total: -1 } } },
    { caso: "un número de páginas incoherente", respuesta: { ...listado, meta: { ...listado.meta, totalPages: 2 } } },
    { caso: "una página vacía con registros esperados", respuesta: { ...listado, data: [] } },
    { caso: "una página fuera de rango con registros", respuesta: { ...listado, meta: { ...listado.meta, page: 2 } } },
  ])("rechaza $caso", async ({ respuesta }) => {
    simularRespuesta(respuesta);

    await comprobarRespuestaInvalida(listarUnidades());
  });
});
