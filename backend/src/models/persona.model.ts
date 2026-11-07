export abstract class Persona {
    constructor(
        readonly id: number,
        protected nombre: string,
        protected apellido: string,
        protected dni: string,
        protected email: string,
        protected telefono?: string
    ) {}

    get nombreCompleto(): string {
        return `${this.nombre} ${this.apellido}`;
    }
}
