import { Persona } from "./persona.model";
import type { Profesional as ProfesionalType } from "../types/entities/profesional.types";
import type { Persona as PersonaType } from "../types/entities/persona.types";

export class Profesional extends Persona {
    private readonly matricula: string;
    private readonly especialidad: string;

    constructor(
        id: number,
        nombre: string,
        apellido: string,
        dni: string,
        email: string,
        telefono: string,
        matricula: string,
        especialidad: string,
    ) {
        super(id, nombre, apellido, dni, email, telefono);
        this.matricula = matricula;
        this.especialidad = especialidad;
    }

    get matriculaPublica(): string {
        return this.matricula;
    }

    get especialidadPublica(): string {
        return this.especialidad;
    }

    public static fromMock(profesional: ProfesionalType, persona: PersonaType): Profesional {
        return new Profesional(
            profesional.persona_id,
            persona.nombre,
            persona.apellido,
            persona.dni.toString(),
            persona.email,
            persona.telefono,
            profesional.matricula.toString(),
            profesional.especialidad,
        );
    }

    public toJSON() {
        return {
            id: this.id,
            nombre: this.nombre,
            apellido: this.apellido,
            dni: this.dni,
            email: this.email,
            telefono: this.telefono ?? "",
            matricula: this.matricula,
            especialidad: this.especialidad,
        };
    }
}
