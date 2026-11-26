
import { describe, expect, it } from "vitest";
import {
  crearReclamoSchema,
  reemplazarReclamoSchema,
  actualizarReclamoSchema,
} from "../../src/validators/reclamo.schema";

const reclamoValido = {
  titulo: "Filtración en baño",
  descripcion: "Hay humedad en el techo",
  estado: "Abierto",
  unidad_funcional_id: 1,
  tipo_reclamo: "Mantenimiento",
};

describe("Reclamo schemas", () => {
  it("acepta un reclamo válido para crear", () => {
    expect(crearReclamoSchema.safeParse(reclamoValido).success).toBe(true);
  });

  it("rechaza un título vacío", () => {
    expect(
      crearReclamoSchema.safeParse({
        ...reclamoValido,
        titulo: " ",
      }).success
    ).toBe(false);
  });

  it("rechaza un ID de unidad funcional inválido", () => {
    expect(
      crearReclamoSchema.safeParse({
        ...reclamoValido,
        unidad_funcional_id: -1,
      }).success
    ).toBe(false);
  });

  it("rechaza propiedades desconocidas", () => {
    expect(
      crearReclamoSchema.safeParse({
        ...reclamoValido,
        id: 10,
      }).success
    ).toBe(false);
  });

  it("acepta un reemplazo completo", () => {
    expect(reemplazarReclamoSchema.safeParse(reclamoValido).success).toBe(true);
  });

  it("rechaza un reemplazo incompleto", () => {
    expect(
      reemplazarReclamoSchema.safeParse({ titulo: "Nuevo título" }).success
    ).toBe(false);
  });

  it("acepta una actualización parcial", () => {
    expect(
      actualizarReclamoSchema.safeParse({ titulo: "Nuevo título" }).success
    ).toBe(true);
  });

  it("acepta null como único campo para quitar el presupuesto", () => {
    expect(actualizarReclamoSchema.safeParse({ presupuesto_id: null }).success).toBe(true);
  });

  it("rechaza un ID de presupuesto inválido en una actualización", () => {
    expect(actualizarReclamoSchema.safeParse({ presupuesto_id: 0 }).success).toBe(false);
  });

  it("rechaza una actualización vacía", () => {
    expect(actualizarReclamoSchema.safeParse({}).success).toBe(false);
  });
});
