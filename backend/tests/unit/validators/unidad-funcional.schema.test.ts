import { describe, expect, it } from "vitest";
import { crearUnidadSchema } from "../../../src/validators/unidad-funcional.schema";

const datosValidos = { piso_dpto: "3° A", consorcio_id: 1 };

function comprobarRechazo(datos: unknown, campo?: string) {
  const resultado = crearUnidadSchema.safeParse(datos);

  expect(resultado.success).toBe(false);
  if (resultado.success) throw new Error("El esquema aceptó datos inválidos");

  expect(resultado.error.issues.length).toBeGreaterThan(0);
  if (campo) {
    expect(resultado.error.issues.some((issue) => issue.path[0] === campo)).toBe(true);
  }
}

describe("crearUnidadSchema", () => {
  it.each([
    { caso: "habituales", datos: datosValidos },
    { caso: "con un carácter en piso y departamento", datos: { piso_dpto: "A", consorcio_id: 1 } },
    {
      caso: "en los límites admitidos, sin consultar si existe el consorcio",
      datos: { piso_dpto: "A".repeat(20), consorcio_id: Number.MAX_SAFE_INTEGER },
    },
  ])("acepta datos $caso y devuelve únicamente los campos de creación", ({ datos }) => {
    const resultado = crearUnidadSchema.safeParse(datos);

    expect(resultado.success).toBe(true);
    if (!resultado.success) throw new Error("El esquema rechazó datos válidos");
    expect(resultado.data).toEqual(datos);
    expect(resultado.data).not.toHaveProperty("id");
  });

  it.each(["piso_dpto", "consorcio_id"])("rechaza la creación si falta %s", (campo) => {
    const datos: Record<string, unknown> = { ...datosValidos };
    delete datos[campo];

    comprobarRechazo(datos, campo);
  });

  describe("piso_dpto", () => {
    it.each([
      { caso: "un texto vacío", valor: "" },
      { caso: "solo espacios", valor: "   " },
      { caso: "más de 20 caracteres", valor: "A".repeat(21) },
      { caso: "un número en lugar de texto", valor: 4 },
    ])("rechaza $caso e identifica el campo", ({ valor }) => {
      comprobarRechazo({ ...datosValidos, piso_dpto: valor }, "piso_dpto");
    });
  });

  describe("consorcio_id", () => {
    it.each([
      { caso: "cero", valor: 0 },
      { caso: "un número negativo", valor: -1 },
      { caso: "un número decimal", valor: 1.5 },
      { caso: "un entero fuera del rango seguro", valor: Number.MAX_SAFE_INTEGER + 1 },
      { caso: "un número enviado como texto", valor: "1" },
      { caso: "null", valor: null },
    ])("rechaza $caso sin convertirlo a un ID válido", ({ valor }) => {
      comprobarRechazo({ ...datosValidos, consorcio_id: valor }, "consorcio_id");
    });
  });

  describe("estructura del body", () => {
    it.each([
      { caso: "ausente", valor: undefined },
      { caso: "null", valor: null },
      { caso: "un array", valor: [datosValidos] },
      { caso: "un texto", valor: "datos" },
    ])("rechaza un body $caso", ({ valor }) => {
      comprobarRechazo(valor);
    });

    it.each([
      { caso: "un ID enviado por el cliente", extra: { id: 99 } },
      { caso: "un campo desconocido", extra: { activo: true } },
    ])("rechaza $caso en lugar de descartarlo silenciosamente", ({ extra }) => {
      comprobarRechazo({ ...datosValidos, ...extra });
    });
  });

  it("informa ambos campos faltantes con mensajes en español", () => {
    const resultado = crearUnidadSchema.safeParse({});

    expect(resultado.success).toBe(false);
    if (resultado.success) throw new Error("El esquema aceptó un body vacío");

    expect(resultado.error.issues).toEqual(expect.arrayContaining([
      expect.objectContaining({ path: ["piso_dpto"], message: expect.stringMatching(/piso.*departamento/i) }),
      expect.objectContaining({ path: ["consorcio_id"], message: expect.stringMatching(/consorcio/i) }),
    ]));
  });
});
