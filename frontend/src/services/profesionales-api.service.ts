import type {
  ActualizarProfesional,
  DatosProfesional,
  Profesional,
  ProfesionalesPaginados,
  ProfesionalesQuery,
} from "../types/profesional.types";
import type { DeleteMessage } from "../types/api.types";
import { httpClient, type OpcionesPeticion, solicitar } from "./http-client.service";

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

function esEnteroSeguro(valor: unknown, minimo: number): valor is number {
  return typeof valor === "number" && Number.isSafeInteger(valor) && valor >= minimo;
}

function esProfesional(valor: unknown): valor is Profesional {
  return (
    esObjeto(valor) &&
    esEnteroSeguro(valor.id, 1) &&
    typeof valor.nombre === "string" && valor.nombre.trim().length > 0 &&
    typeof valor.apellido === "string" && valor.apellido.trim().length > 0 &&
    typeof valor.dni === "string" && valor.dni.trim().length > 0 &&
    typeof valor.email === "string" && valor.email.trim().length > 0 &&
    typeof valor.telefono === "string" &&
    typeof valor.matricula === "string" && valor.matricula.trim().length > 0 &&
    typeof valor.especialidad === "string" && valor.especialidad.trim().length > 0
  );
}

function validarProfesionalPorId(id: number) {
  return (valor: unknown) => esProfesional(valor) && valor.id === id;
}

export function listarProfesionales(
  query: ProfesionalesQuery = {},
  opciones: OpcionesPeticion = {},
): Promise<ProfesionalesPaginados> {
  return solicitar<ProfesionalesPaginados>(() => httpClient.get("/profesionales", { ...opciones, params: query }));
}

export function obtenerProfesional(id: number, opciones: OpcionesPeticion = {}): Promise<Profesional> {
  return solicitar<Profesional>(
    () => httpClient.get(`/profesionales/${id}`, opciones),
    validarProfesionalPorId(id),
  );
}

export function crearProfesional(
  datos: DatosProfesional,
  opciones: OpcionesPeticion = {},
): Promise<Profesional> {
  return solicitar<Profesional>(
    () => httpClient.post("/profesionales", datos, opciones),
    esProfesional,
  );
}

export function reemplazarProfesional(
  id: number,
  datos: DatosProfesional,
  opciones: OpcionesPeticion = {},
): Promise<Profesional> {
  return solicitar<Profesional>(
    () => httpClient.put(`/profesionales/${id}`, datos, opciones),
    validarProfesionalPorId(id),
  );
}

export function actualizarProfesional(
  id: number,
  cambios: ActualizarProfesional,
  opciones: OpcionesPeticion = {},
): Promise<Profesional> {
  return solicitar<Profesional>(
    () => httpClient.patch(`/profesionales/${id}`, cambios, opciones),
    validarProfesionalPorId(id),
  );
}

export function eliminarProfesional(
  id: number,
  opciones: OpcionesPeticion = {},
): Promise<DeleteMessage> {
  return solicitar<DeleteMessage>(() => httpClient.delete(`/profesionales/${id}`, opciones));
}
