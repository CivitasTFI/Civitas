import { object, z } from "zod";

const estadosValidos = [
        'Abierto', 'En Licitacion', 'Adjudicado', 
        'En Tramite Admin', 'Resuelto', 'Cancelado'
    ] as const;

const tipoReclamoValidos = [
    'Mantenimiento', 'Convivencia'
] as const;

const textoNoVacio = (campo: string) =>
  z.string({ error: `El campo ${campo} debe ser un texto` })
    .refine((val) => val.trim().length > 0, {
      error: `El campo ${campo} debe ser un texto no vacío`,
    });


const camposReclamoSchema = {
    titulo: textoNoVacio("titulo"),
    descripcion: textoNoVacio("descripcion"),
    estado: z.enum(estadosValidos, {message: `El estado debe ser un string y debe ser ${estadosValidos.join(", ")}`}),
    unidad_funcional_id: z.number().int().positive({error: "El ID de la unidad funcional debe ser un entero seguro positivo"}),
    presupuesto_id: z.number().int().positive({ error: "El ID del presupuesto debe ser un entero seguro positivo" })
        .optional()
        .nullable(),
    tipo_reclamo: z.enum(tipoReclamoValidos, {message: `El estado debe ser un string y debe ser ${tipoReclamoValidos.join(", ")}`})
};

//POST
export const crearReclamoSchema = z.object(camposReclamoSchema).strict();

//PUT
export const reemplazarReclamoSchema = crearReclamoSchema;

//PATCH
export const actualizarReclamoSchema = crearReclamoSchema.partial()
    .refine((datos) => Object.values(datos).some((valor) => valor !== undefined),
        {
            message: "Se debe enviar al menos un campo para actualizar el reclamo"
        }
    );
    

export type CrearReclamoInput = z.infer<typeof crearReclamoSchema>;
export type reemplazarReclamoSchema = z.infer<typeof reemplazarReclamoSchema>;
export type ActualizarReclamoInput = z.infer<typeof actualizarReclamoSchema>;

