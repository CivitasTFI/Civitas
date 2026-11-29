export interface Presupuesto {
    id: number;
    fecha_emision: Date;
    monto: number;
    estado: string;
    plazo_dias: number;
    detalle: string;
    reclamo_id: number;
    profesional_id: number;
}