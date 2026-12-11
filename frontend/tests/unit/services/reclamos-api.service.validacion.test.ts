
// @vitest-environment node
import { describe, expect, it } from "vitest";
import { instalarMockHttpClient } from "../../utils/helpers-compartidos/mock-http-client";
import { ApiError } from "../../../src/services/http-client.service";
import { actualizarReclamo, crearReclamo } from "../../../src/services/reclamos-api.service";
import type { Reclamo } from "../../../src/types/reclamo.types";

const datos = {
  titulo: "Filtración en baño",
  descripcion: "Hay humedad en el techo",
  estado: "Abierto" as const,
  consorcio_id: 1,
  unidad_funcional_id: 1,
  tipo_reclamo: "Mantenimiento" as const,
};

const reclamo: Reclamo = {
  id: 7,
  ...datos,
  fecha_creacion: "2026-11-23T12:00:00.000Z",
};

describe("API de reclamos - alta y edición", () => {
  it("envía un POST para crear un reclamo", async () => {
    instalarMockHttpClient(async (url, opciones) => {
      expect(url).toContain("/reclamos");
      expect(opciones?.method).toBe("POST");
      expect(JSON.parse(String(opciones?.body))).toEqual(datos);

      return Response.json(
        { success: true, data: reclamo },
        { status: 201 },
      );
    });

    await expect(crearReclamo(datos)).resolves.toEqual(reclamo);
  });

  it("envía un PATCH con los cambios parciales del reclamo", async () => {
    const cambios = { titulo: "Filtración solucionada" };
    const actualizado = { ...reclamo, ...cambios };

    instalarMockHttpClient(async (url, opciones) => {
      expect(url).toContain("/reclamos/7");
      expect(opciones?.method).toBe("PATCH");
      expect(JSON.parse(String(opciones?.body))).toEqual(cambios);

      return Response.json(
        { success: true, data: actualizado },
        { status: 200 },
      );
    });

    await expect(actualizarReclamo(7, cambios)).resolves.toEqual(actualizado);
  });

  it("propaga los errores de validación del backend", async () => {
    instalarMockHttpClient(async () =>
      Response.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "El título es obligatorio",
          },
        },
        { status: 400 },
      ),
    );

    const resultado = crearReclamo(datos);

    await expect(resultado).rejects.toBeInstanceOf(ApiError);
    await expect(resultado).rejects.toMatchObject({
      status: 400,
      code: "VALIDATION_ERROR",
    });
  });
});
