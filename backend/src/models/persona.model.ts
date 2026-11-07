export abstract class Persona {
  constructor(
    readonly id: number,
    readonly nombre: string,
    readonly apellido: string,
    readonly dni: string,
    readonly email: string,
    readonly telefono?: string
  ) {
    if (!Number.isSafeInteger(id) || id <= 0) {
      throw new Error("El ID de la persona debe ser un entero seguro positivo");
    }
    if ([nombre, apellido, dni, email].some(
      (valor) => typeof valor !== "string" || valor.trim() === ""
    )) {
      throw new Error("Nombre, apellido, DNI y email deben ser textos no vacíos");
    }
    if (telefono !== undefined && typeof telefono !== "string") {
      throw new Error("El teléfono debe ser un texto");
    }
  }

  get nombreCompleto(): string {
    return `${this.nombre} ${this.apellido}`;
  }
}
