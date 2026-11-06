import { Persona } from "./persona";
import { Profesional as ProfesionalType } from "../types/entities/profesional.types";
import { Persona as PersonaType } from "../types/entities/persona.types";

export class Profesional extends Persona {
    private _matricula: string;
    private _especialidad: string;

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
        this._matricula = matricula;
        this._especialidad = especialidad;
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
            matricula: this._matricula,
            especialidad: this._especialidad,
        };
    }
}