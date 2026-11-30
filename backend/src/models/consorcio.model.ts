import type { Consorcio as ConsorcioData } from "../types/entities/consorcio.types";

export class Consorcio implements ConsorcioData {
  readonly id: number;
  readonly nombre: string;
  readonly calle: string;
  readonly numero: number;
  readonly ciudad: string;

  constructor(props: ConsorcioData) {
    if (!Number.isSafeInteger(props.id) || props.id <= 0) {
      throw new Error("El ID del consorcio debe ser un entero seguro positivo");
    }

    if (
      [props.nombre, props.calle, props.ciudad].some(
        (valor) => typeof valor !== "string" || valor.trim() === ""
      )
    ) {
      throw new Error("Nombre, calle y ciudad deben ser textos no vacíos");
    }

    if (!Number.isInteger(props.numero) || props.numero < 1 || props.numero > 9999) {
      throw new Error("El número del domicilio debe ser un entero entre 1 y 9999");
    }

    this.id = props.id;
    this.nombre = props.nombre;
    this.calle = props.calle;
    this.numero = props.numero;
    this.ciudad = props.ciudad;
  }
}
