import { z } from "zod";

export const crearUnidadSchema = z.strictObject({
  piso_dpto: z.string({ error: "El piso y departamento es obligatorio y debe ser un texto" })
    .max(20, { error: "El piso y departamento debe tener hasta 20 caracteres" })
    .refine((valor) => valor.trim().length > 0, {
      error: "El piso y departamento no puede estar vacío ni contener solo espacios",
    }),
  consorcio_id: z.int({ error: "El ID de consorcio debe ser un entero seguro positivo" })
    .positive({ error: "El ID de consorcio debe ser un entero seguro positivo" }),
}, {
  error: "El cuerpo debe ser un objeto que contenga únicamente piso_dpto y consorcio_id",
});

export const reemplazarUnidadSchema = crearUnidadSchema;

export const actualizarUnidadSchema = crearUnidadSchema.partial()
  .refine((datos) => datos.piso_dpto !== undefined || datos.consorcio_id !== undefined, {
    error: "Se debe enviar al menos un campo para actualizar la unidad funcional",
  });

export type CrearUnidadInput = z.infer<typeof crearUnidadSchema>;
export type ReemplazarUnidadInput = z.infer<typeof reemplazarUnidadSchema>;
export type ActualizarUnidadInput = z.infer<typeof actualizarUnidadSchema>;
