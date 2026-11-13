import { z } from "zod";

// Definimos la forma exacta que debe tener el JSON que llega por HTTP
export const crearConsorcioSchema = z.object({
  nombre: z.string().trim().min(1, "El nombre es obligatorio"),
  calle: z.string().trim().min(1, "La calle es obligatoria"),
  numero: z.number(),
  ciudad: z.string().trim().min(1, "La ciudad es obligatoria"),
});

// TypeScript infiere el tipo automáticamente desde Zod
export type CrearConsorcioInput = z.infer<typeof crearConsorcioSchema>;
