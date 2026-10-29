export interface Reclamo {
    id: number;
    titulo: string;
    descripcion: string;
    estado: 'Abierto' | 'En Licitacion' | 'Adjudicado' | 'En Tramite Admin' | 'Resuelto' | 'Cancelado';
    fecha_creacion: Date;
    unidad_funcional_id: number;
    presupuesto_id?: number | null;
    tipo_reclamo: 'Mantenimiento' | 'Convivencia';
}