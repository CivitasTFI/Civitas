import type { UnidadFuncional as UnidadFuncionalData } from "../types/entities/unidad-funcional.types";

export class UnidadFuncional implements UnidadFuncionalData {
  readonly id: number;
  readonly piso_dpto: string;
  readonly consorcio_id: number;

  constructor(props: UnidadFuncionalData) {
    if (!Number.isSafeInteger(props.id) || props.id <= 0) {
      throw new Error("El ID de la unidad funcional debe ser un entero seguro positivo");
    }

    if (!Number.isSafeInteger(props.consorcio_id) || props.consorcio_id <= 0) {
      throw new Error("El ID del consorcio debe ser un entero seguro positivo");
    }

    if (
      typeof props.piso_dpto !== "string" ||
      props.piso_dpto.trim() === "" ||
      props.piso_dpto.length > 20
    ) {
      throw new Error("El piso y departamento debe ser un texto válido de hasta 20 caracteres");
    }

    this.id = props.id;
    this.piso_dpto = props.piso_dpto;
    this.consorcio_id = props.consorcio_id;
  }
}
