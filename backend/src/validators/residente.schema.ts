import { z } from "zod";

const textoNoVacio = (campo: string) =>
  z.string({ error: `El campo ${campo} debe ser un texto` })
    .refine((val) => val.trim().length > 0, {
      error: `El campo ${campo} debe ser un texto no vacío`,
    });

export const crearResidenteSchema = z.object({
  nombre: textoNoVacio("nombre"),
  apellido: textoNoVacio("apellido"),
  dni: textoNoVacio("dni"),
  email: textoNoVacio("email"),
  telefono: z.string({ error: "El campo telefono debe ser un texto" }).optional(),
});

export const actualizarResidenteSchema = z.object({
  nombre: textoNoVacio("nombre").optional(),
  apellido: textoNoVacio("apellido").optional(),
  dni: textoNoVacio("dni").optional(),
  email: textoNoVacio("email").optional(),
  telefono: z.string({ error: "El campo telefono debe ser un texto" }).optional(),
});

export type CrearResidenteInput = z.infer<typeof crearResidenteSchema>;
export type ActualizarResidenteInput = z.infer<typeof actualizarResidenteSchema>;
