import type { CrearResidenteDto, ActualizarResidenteDto } from "../dtos/residente.dto";
import { AppError } from "../utils/app.error";

// Valida el transporte sin agregar dependencias: Zod sigue pendiente en el proyecto.
export function validarResidente(datos: unknown, parcial: false): CrearResidenteDto;
export function validarResidente(datos: unknown, parcial: true): ActualizarResidenteDto;
export function validarResidente(datos: unknown, parcial: boolean): ActualizarResidenteDto {
  if (datos === null || typeof datos !== "object" || Array.isArray(datos)) {
    throw new AppError(400, "INVALID_BODY", "Los datos del residente deben ser un objeto");
  }
  const body = datos as Record<string, unknown>;
  const resultado: ActualizarResidenteDto = {};
  for (const campo of ["nombre", "apellido", "dni", "email", "telefono"] as const) {
    const valor = body[campo];
    if (valor === undefined && (parcial || campo === "telefono")) continue;
    if (typeof valor !== "string" || (campo !== "telefono" && valor.trim() === "")) {
      throw new AppError(400, "INVALID_BODY", `El campo ${campo} debe ser un texto${campo === "telefono" ? "" : " no vacío"}`);
    }
    resultado[campo] = valor;
  }
  return resultado;
}
