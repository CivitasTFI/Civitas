export abstract class Persona {
    constructor(
        protected id: number,
        protected nombre: string,
        protected apellido: string,
        protected dni: string,
        protected email: string,
        protected telefono?: string
    ) {}

    get Id(): number {
        return this.id
    }

    get nombreCompleto(): string {
        return `${this.nombre} ${this.apellido}`;
    }
};