import {Reclamo as ReclamoData} from "../types/entities/reclamo.types";

export class Reclamos implements ReclamoData {
    readonly id: number;
    readonly titulo: string;
    readonly descripcion: string;
    readonly estado: 'Abierto' | 'En Licitacion' | 'Adjudicado' | 'En Tramite Admin' | 'Resuelto' | 'Cancelado';
    readonly fecha_creacion: Date;
    readonly consorcio_id: number;
    readonly unidad_funcional_id?: number | null;
    readonly presupuesto_id?: number | null | undefined;
    readonly tipo_reclamo: "Mantenimiento" | "Convivencia";

    constructor(props: ReclamoData){
        ValidarReclamo(props);
        
        this.id = props.id;
        this.titulo = props.titulo;
        this.descripcion = props.descripcion;
        this.estado = props.estado;
        this.fecha_creacion = props.fecha_creacion;
        this.consorcio_id = props.consorcio_id;
        this.unidad_funcional_id = props.unidad_funcional_id;
        this.presupuesto_id = props.presupuesto_id;
        this.tipo_reclamo = props.tipo_reclamo;
    }
}

function ValidarReclamo (props: ReclamoData): void {
    const estadosValidos = [
        'Abierto', 'En Licitacion', 'Adjudicado', 
        'En Tramite Admin', 'Resuelto', 'Cancelado'
    ];

    const reclamosValidos = ["Mantenimiento", "Convivencia"];

    if (!Number.isInteger(props.id) || props.id <= 0) {
        throw new Error("El ID del reclamo debe ser un entero positivo");
    }

    if (typeof props.titulo !== "string" || props.titulo.trim() === "") {
        throw new Error("El titulo debe ser un string y no debe estar vacío");
    }

    if (typeof props.descripcion !== "string" || props.descripcion.trim() === "") {
        throw new Error("La descripción debe ser un string y no debe estar vacía");
    }

    if (typeof props.estado !== "string" || !estadosValidos.includes(props.estado)) {
        throw new Error(`El estado debe ser un string y debe ser ${estadosValidos.join(", ")}`)
    }

    if (!(props.fecha_creacion instanceof Date) || isNaN(props.fecha_creacion.getTime())) {
        throw new Error("La fecha de creación debe ser Date y la fecha debe ser válida")
    }

    if (!Number.isSafeInteger(props.consorcio_id) || props.consorcio_id <= 0) {
        throw new Error("El ID del consorcio debe ser un entero positivo");
    }
    if (props.unidad_funcional_id !== undefined && props.unidad_funcional_id !== null &&
        (!Number.isSafeInteger(props.unidad_funcional_id) || props.unidad_funcional_id <= 0)) {
        throw new Error("El ID de la unidad funcional debe ser un entero positivo o nulo");
    }

    if (
        (props.presupuesto_id !== undefined && props.presupuesto_id !== null)  
        && (!Number.isInteger(props.presupuesto_id) || props.presupuesto_id <= 0)
    ) {
        throw new Error("El ID del presupuesto debe ser un entero positivo");
    }

    if (typeof props.tipo_reclamo !== "string" || !reclamosValidos.includes(props.tipo_reclamo)) {
        throw new Error(`El tipo de reclamo debe ser un string y debe ser de tipo ${reclamosValidos.join("o ")}`);
    }
}
