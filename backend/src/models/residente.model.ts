import { Persona } from "./persona.model";

export class Residente extends Persona {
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
