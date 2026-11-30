import { z } from "zod";

// Definimos la forma exacta que debe tener el JSON que llega por HTTP
export const crearConsorcioSchema = z.object({
  nombre: z.string().trim().min(1, "El nombre es obligatorio"),
  calle: z.string().trim().min(1, "La calle es obligatoria"),
  numero: z.number().int().min(1).max(9999),
  ciudad: z.string().trim().min(1, "La ciudad es obligatoria"),
});

export const reemplazarConsorcioSchema = crearConsorcioSchema.strict();

export const actualizarConsorcioSchema = reemplazarConsorcioSchema.partial()
  .refine((datos) => Object.values(datos).some((valor) => valor !== undefined), {
    message: "Se debe enviar al menos un campo para actualizar el consorcio",
  });

// TypeScript infiere el tipo automáticamente desde Zod
export type CrearConsorcioInput = z.infer<typeof crearConsorcioSchema>;
export type ReemplazarConsorcioInput = z.infer<typeof reemplazarConsorcioSchema>;
export type ActualizarConsorcioInput = z.infer<typeof actualizarConsorcioSchema>;
