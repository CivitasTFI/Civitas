import type { ZodType } from "zod";
import { describe, expect, it } from "vitest";
import { actualizarUnidadSchema, reemplazarUnidadSchema } from "../../../src/validators/unidad-funcional.schema";

const datosValidos = { piso_dpto: "3° A", consorcio_id: 1 };

function comprobarRechazo(schema: ZodType, datos: unknown, campo?: string) {
  const resultado = schema.safeParse(datos);

  expect(resultado.success).toBe(false);
  if (resultado.success) throw new Error("El esquema aceptó datos inválidos");

  expect(resultado.error.issues.length).toBeGreaterThan(0);
  if (campo) {
    expect(resultado.error.issues.some((issue) => issue.path[0] === campo)).toBe(true);
  }
}

describe("reemplazarUnidadSchema (PUT)", () => {
  it.each([
    { caso: "habituales", datos: datosValidos },
    {
      caso: "en los límites admitidos",
      datos: { piso_dpto: "A".repeat(20), consorcio_id: Number.MAX_SAFE_INTEGER },
    },
  ])("acepta datos completos $caso sin generar un ID", ({ datos }) => {
    const resultado = reemplazarUnidadSchema.safeParse(datos);

    expect(resultado.success).toBe(true);
    if (!resultado.success) throw new Error("El esquema rechazó datos válidos");
    expect(resultado.data).toStrictEqual(datos);
    expect(resultado.data).not.toHaveProperty("id");
  });

  it.each(["piso_dpto", "consorcio_id"])("rechaza el reemplazo si falta %s", (campo) => {
    const datos: Record<string, unknown> = { ...datosValidos };
    delete datos[campo];

    comprobarRechazo(reemplazarUnidadSchema, datos, campo);
  });

  it("rechaza un objeto vacío porque PUT requiere ambos campos", () => {
    comprobarRechazo(reemplazarUnidadSchema, {});
  });

  it.each([
    { caso: "piso y departamento con solo espacios", campo: "piso_dpto", valor: "   " },
    { caso: "un ID de consorcio decimal", campo: "consorcio_id", valor: 1.5 },
  ])("rechaza $caso aunque estén presentes ambos campos", ({ campo, valor }) => {
    comprobarRechazo(reemplazarUnidadSchema, { ...datosValidos, [campo]: valor }, campo);
  });

  it.each([
    { caso: "el ID de la unidad", extra: { id: 7 } },
    { caso: "un campo desconocido", extra: { activo: true } },
  ])("rechaza $caso en el body de reemplazo", ({ extra }) => {
    comprobarRechazo(reemplazarUnidadSchema, { ...datosValidos, ...extra });
  });
});

describe("actualizarUnidadSchema (PATCH)", () => {
  it.each([
    { caso: "solo piso y departamento", datos: { piso_dpto: "PB C" } },
    { caso: "solo el consorcio", datos: { consorcio_id: 2 } },
    {
      caso: "ambos campos en los límites admitidos",
      datos: { piso_dpto: "A".repeat(20), consorcio_id: Number.MAX_SAFE_INTEGER },
    },
  ])("acepta actualizar $caso sin agregar campos omitidos", ({ datos }) => {
    const resultado = actualizarUnidadSchema.safeParse(datos);

    expect(resultado.success).toBe(true);
    if (!resultado.success) throw new Error("El esquema rechazó datos válidos");
    expect(resultado.data).toStrictEqual(datos);
  });

  it("rechaza un objeto vacío e informa en español que debe enviarse al menos un campo", () => {
    const resultado = actualizarUnidadSchema.safeParse({});

    expect(resultado.success).toBe(false);
    if (resultado.success) throw new Error("El esquema aceptó un PATCH vacío");
    expect(resultado.error.issues).toEqual(expect.arrayContaining([
      expect.objectContaining({ path: [], message: expect.stringMatching(/al menos.*campo/i) }),
    ]));
  });

  it.each([
    { caso: "piso y departamento vacío", campo: "piso_dpto", valor: "" },
    { caso: "piso y departamento con solo espacios", campo: "piso_dpto", valor: "   " },
    { caso: "piso y departamento de más de 20 caracteres", campo: "piso_dpto", valor: "A".repeat(21) },
    { caso: "piso y departamento enviado como número", campo: "piso_dpto", valor: 4 },
    { caso: "consorcio cero", campo: "consorcio_id", valor: 0 },
    { caso: "consorcio negativo", campo: "consorcio_id", valor: -1 },
    { caso: "consorcio decimal", campo: "consorcio_id", valor: 1.5 },
    { caso: "consorcio fuera del rango entero seguro", campo: "consorcio_id", valor: Number.MAX_SAFE_INTEGER + 1 },
    { caso: "consorcio enviado como texto", campo: "consorcio_id", valor: "1" },
    { caso: "consorcio null", campo: "consorcio_id", valor: null },
  ])("rechaza $caso aunque el otro campo no se envíe", ({ campo, valor }) => {
    comprobarRechazo(actualizarUnidadSchema, { [campo]: valor }, campo);
  });

  it.each([
    { caso: "el ID de la unidad", extra: { id: 7 } },
    { caso: "un campo desconocido", extra: { activo: true } },
  ])("rechaza $caso aunque incluya un cambio válido", ({ extra }) => {
    comprobarRechazo(actualizarUnidadSchema, { piso_dpto: "PB C", ...extra });
  });

  it.each([
    { caso: "null", valor: null },
    { caso: "un array", valor: [{ piso_dpto: "PB C" }] },
  ])("rechaza un body $caso", ({ valor }) => {
    comprobarRechazo(actualizarUnidadSchema, valor);
  });
});
