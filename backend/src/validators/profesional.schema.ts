import { z } from "zod";

const textoNoVacio = (campo: string) =>
  z.string({ error: `El campo ${campo} debe ser un texto` })
    .refine((valor) => valor.trim().length > 0, {
      error: `El campo ${campo} debe ser un texto no vacío`,
    });

export const crearProfesionalSchema = z.strictObject({
  nombre: textoNoVacio("nombre"),
  apellido: textoNoVacio("apellido"),
  dni: textoNoVacio("dni"),
  email: textoNoVacio("email"),
  telefono: z.string({ error: "El campo telefono debe ser un texto" }).optional(),
  matricula: textoNoVacio("matricula"),
  especialidad: textoNoVacio("especialidad"),
});

export const reemplazarProfesionalSchema = crearProfesionalSchema;

export const actualizarProfesionalSchema = crearProfesionalSchema
  .partial()
  .refine(
    (datos) => Object.values(datos).some((valor) => valor !== undefined),
    { error: "Se debe enviar al menos un campo para actualizar el profesional" },
  );

export type CrearProfesionalInput = z.infer<typeof crearProfesionalSchema>;
export type ReemplazarProfesionalInput = z.infer<typeof reemplazarProfesionalSchema>;
export type ActualizarProfesionalInput = z.infer<typeof actualizarProfesionalSchema>;