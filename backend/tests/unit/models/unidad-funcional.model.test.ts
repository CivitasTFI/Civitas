import { describe, expect, it } from "vitest";
import { UnidadFuncional } from "../../../src/models/unidad-funcional.model";
import type { UnidadFuncional as UnidadFuncionalData } from "../../../src/types/entities/unidad-funcional.types";

const datosValidos: UnidadFuncionalData = {
  id: 1,
  piso_dpto: "3° A",
  consorcio_id: 1,
};

describe("Modelo UnidadFuncional", () => {
  it("permite crear una unidad con los campos del contrato", () => {
    const unidad = new UnidadFuncional({ ...datosValidos });

    expect(unidad.id).toBe(datosValidos.id);
    expect(unidad.piso_dpto).toBe(datosValidos.piso_dpto);
    expect(unidad.consorcio_id).toBe(datosValidos.consorcio_id);
  });

  it("se serializa con los tres campos públicos y conserva piso_dpto", () => {
    const unidad = new UnidadFuncional({ ...datosValidos });

    expect(JSON.parse(JSON.stringify(unidad))).toEqual(datosValidos);
  });

  describe.each(["id", "consorcio_id"] as const)("%s", (campo) => {
    it.each([
      { caso: "cero", valor: 0 },
      { caso: "un número negativo", valor: -1 },
      { caso: "un número decimal", valor: 1.5 },
      { caso: "NaN", valor: Number.NaN },
      { caso: "infinito positivo", valor: Number.POSITIVE_INFINITY },
      { caso: "infinito negativo", valor: Number.NEGATIVE_INFINITY },
      { caso: "un entero no seguro", valor: Number.MAX_SAFE_INTEGER + 1 },
    ])("rechaza $caso", ({ valor }) => {
      expect(
        () => new UnidadFuncional({ ...datosValidos, [campo]: valor })
      ).toThrow(Error);
    });

    it("acepta el mayor entero seguro positivo", () => {
      const unidad = new UnidadFuncional({
        ...datosValidos,
        [campo]: Number.MAX_SAFE_INTEGER,
      });

      expect(unidad[campo]).toBe(Number.MAX_SAFE_INTEGER);
    });
  });

  describe("piso_dpto", () => {
    it.each([
      { caso: "un texto vacío", valor: "" },
      { caso: "solo espacios", valor: "   " },
      { caso: "solo tabulaciones y saltos de línea", valor: "\t\n" },
    ])("rechaza $caso", ({ valor }) => {
      expect(
        () => new UnidadFuncional({ ...datosValidos, piso_dpto: valor })
      ).toThrow(Error);
    });

    it("acepta un texto de 20 caracteres", () => {
      const pisoDpto = "A".repeat(20);

      const unidad = new UnidadFuncional({
        ...datosValidos,
        piso_dpto: pisoDpto,
      });

      expect(unidad.piso_dpto).toBe(pisoDpto);
    });

    it("rechaza un texto de más de 20 caracteres", () => {
      expect(
        () =>
          new UnidadFuncional({
            ...datosValidos,
            piso_dpto: "A".repeat(21),
          })
      ).toThrow(Error);
    });
  });
});
