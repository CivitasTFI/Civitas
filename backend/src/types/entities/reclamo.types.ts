export interface Reclamo {
    id: number;
    titulo: string;
    descripcion: string;
    estado: 'Abierto' | 'En Licitacion' | 'Adjudicado' | 'Resuelto' | 'Cancelado';
    fecha_creacion: Date;
    unidad_funcional_id: number;
    presupuesto_id?: number | null;
}