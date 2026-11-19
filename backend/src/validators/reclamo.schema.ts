import { z } from "zod";

const estadosValidos = [
        'Abierto', 'En Licitacion', 'Adjudicado', 
        'En Tramite Admin', 'Resuelto', 'Cancelado'
    ];

const tipoReclamoValidos = [
    'Mantenimiento', 'Convivencia'
];

const textoNoVacio = (campo: string) =>
  z.string({ error: `El campo ${campo} debe ser un texto` })
    .refine((val) => val.trim().length > 0, {
      error: `El campo ${campo} debe ser un texto no vacío`,
    });

export const crearReclamoSchema = z.object({
    id: z.int({ error: "El ID del reclamo debe ser un entero seguro positivo" })
        .positive({ error: "El ID del reclamo debe ser un entero seguro positivo" }),
    titulo: textoNoVacio("titulo"),
    descripcion: textoNoVacio("descripcion"),
    estado: textoNoVacio("estado")
        .refine ((estado) => estadosValidos.includes(estado),
        {message: `El estado debe ser un string y debe ser ${estadosValidos.join(", ")}`}),
    fecha_creacion: z.coerce.date({error: "La fecha de creación debe ser válida"}),
    unidad_funcional_id: z.int({error: "El ID de la unidad funcional debe ser un entero seguro positivo"}),
    presupuesto_id: z.int({ error: "El ID del reclamo debe ser un entero seguro positivo" })
        .positive({ error: "El ID del reclamo debe ser un entero seguro positivo" })
        .optional()
        .nullable(),
    tipo_reclamo: textoNoVacio("tipo_reclamo")
        .refine ((valor) => tipoReclamoValidos.includes(valor),
        {message: `El estado debe ser un string y debe ser ${tipoReclamoValidos.join(", ")}`}
    )

})

export type CrearReclamoInput = z.infer<typeof crearReclamoSchema>

