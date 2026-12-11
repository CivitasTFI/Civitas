import { describe, expect, it } from "vitest";
import { Consorcio } from "../../../src/models/consorcio.model";
import type { Consorcio as ConsorcioData } from "../../../src/types/entities/consorcio.types";

const datosValidos: ConsorcioData = {
  id: 1,
  nombre: "Edificio Rivadavia",
  calle: "Av. Rivadavia",
  numero: 4500,
  ciudad: "Buenos Aires",
};

describe("Modelo Consorcio", () => {
  it.each([1, 9999])("acepta el número de domicilio %s", (numero) => {
    const consorcio = new Consorcio({ ...datosValidos, numero });

    expect(consorcio.numero).toBe(numero);
  });

  it.each([
    { caso: "cero", valor: 0 },
    { caso: "un número negativo", valor: -1 },
    { caso: "un número decimal", valor: 1.5 },
    { caso: "un valor superior al máximo", valor: 10000 },
    { caso: "NaN", valor: Number.NaN },
    { caso: "infinito positivo", valor: Number.POSITIVE_INFINITY },
    { caso: "infinito negativo", valor: Number.NEGATIVE_INFINITY },
  ])("rechaza $caso como número de domicilio", ({ valor }) => {
    expect(() => new Consorcio({ ...datosValidos, numero: valor })).toThrow(Error);
  });
});
