// @vitest-environment node
import { describe, expect, it } from "vitest";
import { instalarMockHttpClient } from "../../utils/helpers-compartidos/mock-http-client";
import { ApiError } from "../../../src/services/http-client.service";
import {
  actualizarProfesional,
  crearProfesional,
  eliminarProfesional,
  obtenerProfesional,
  reemplazarProfesional,
} from "../../../src/services/profesionales-api.service";

const datos = {
  nombre: "Lucas",
  apellido: "Méndez",
  dni: "40111222",
  email: "lucas.prof@example.com",
  matricula: "990011",
  especialidad: "Gasista",
};

const profesional = { id: 9, ...datos, telefono: "" };

const operacionesPorId = [
  { metodo: "GET", ejecutar: () => obtenerProfesional(9) },
  { metodo: "PUT", ejecutar: () => reemplazarProfesional(9, datos) },
  { metodo: "PATCH", ejecutar: () => actualizarProfesional(9, { especialidad: "Electricidad" }) },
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
  { metodo: "POST", ejecutar: () => crearProfesional(datos), status: 201 },
])("Respuesta de $metodo para un profesional", ({ ejecutar, status }) => {
  it("acepta un profesional completo", async () => {
    simularRespuesta(profesional, status);
    await expect(ejecutar()).resolves.toEqual(profesional);
  });

  it.each([
    { caso: "nula", respuesta: null },
    { caso: "con solo el ID", respuesta: { id: profesional.id } },
  ])("rechaza una representación $caso", async ({ respuesta }) => {
    simularRespuesta(respuesta, status);
    await comprobarRespuestaInvalida(ejecutar(), status);
  });
});

it.each(operacionesPorId)("rechaza otro profesional en una respuesta $metodo", async ({ ejecutar }) => {
  simularRespuesta({ ...profesional, id: 12 });
  await comprobarRespuestaInvalida(ejecutar());
});

it("acepta el mensaje de eliminación", async () => {
  const mensaje = { message: "Profesional eliminado correctamente." };
  simularRespuesta(mensaje);
  await expect(eliminarProfesional(9)).resolves.toEqual(mensaje);
});