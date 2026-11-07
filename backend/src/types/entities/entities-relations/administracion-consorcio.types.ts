export interface AdministracionConsorcio {
    administrador_id: number;
    consorcio_id: number;
    fecha_inicio: Date;
    estado: 'activo' | 'inactivo';
}