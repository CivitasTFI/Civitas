import { Persona } from './Persona';

export class Residente extends Persona {
  constructor(
    id: number,
    nombre: string,
    apellido: string,
    dni: string,
    email: string,
    telefono?: string
  ) {
    super(id, nombre, apellido, dni, email, telefono);
  }

  // Al ser 'protected' en Persona, podés acceder a this.nombre, this.id, etc.
  toJSON() {
    return {
      personaId: this.id,
      nombre: this.nombre,
      apellido: this.apellido,
      dni: this.dni,
      email: this.email,
      telefono: this.telefono,
      nombreCompleto: this.nombreCompleto,
    };
  }
}