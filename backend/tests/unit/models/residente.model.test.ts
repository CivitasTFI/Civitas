import { describe, expect, it } from "vitest";
import { Residente } from "../../../src/models/residente.model";

describe("Residente", () => {
  it("conserva el contrato HTTP y calcula el nombre completo", () => {
    const residente = new Residente(1, "Ana", "Pérez", "12345678", "ana@example.com");
    expect(residente.toJSON()).toEqual({
      personaId: 1, nombre: "Ana", apellido: "Pérez", dni: "12345678",
      email: "ana@example.com", telefono: undefined, nombreCompleto: "Ana Pérez",
    });
  });

  it.each([0, -1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1])(
    "rechaza el ID inválido %s", (id) => {
      expect(() => new Residente(id, "Ana", "Pérez", "123", "ana@example.com")).toThrow();
    }
  );

  it.each(["nombre", "apellido", "dni", "email"] as const)(
    "impide crear un residente con %s vacío", (campo) => {
      const datos = { nombre: "Ana", apellido: "Pérez", dni: "123", email: "ana@example.com" };
      datos[campo] = "   ";
      expect(() => new Residente(1, datos.nombre, datos.apellido, datos.dni, datos.email)).toThrow();
    }
  );
});
