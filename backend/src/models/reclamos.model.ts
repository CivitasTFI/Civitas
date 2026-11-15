import {Reclamo as ReclamoData} from "../types/entities/reclamo.types";

export class Reclamos implements ReclamoData {
    readonly id: number;
    readonly titulo: string;
    readonly descripcion: string;
    readonly estado: 'Abierto' | 'En Licitacion' | 'Adjudicado' | 'En Tramite Admin' | 'Resuelto' | 'Cancelado';
    readonly fecha_creacion: Date;
    readonly unidad_funcional_id: number;
    readonly presupuesto_id?: number | null | undefined;
    readonly tipo_reclamo: "Mantenimiento" | "Convivencia";

    constructor(props: ReclamoData){
        this.id = props.id;
        this.titulo = props.titulo;
        this.descripcion = props.descripcion;
        this.estado = props.estado;
        this.fecha_creacion = props.fecha_creacion;
        this.unidad_funcional_id = props.unidad_funcional_id;
        this.presupuesto_id = props.presupuesto_id;
        this.tipo_reclamo = props.tipo_reclamo;
    }
}