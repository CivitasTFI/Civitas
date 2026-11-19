import type { Profesional, ProfesionalesPaginados, ProfesionalesQuery } from "../types/profesional.types";
import { httpClient, type OpcionesPeticion, solicitar } from "./http-client.service";

export function listarProfesionales(
  query: ProfesionalesQuery = {},
  opciones: OpcionesPeticion = {},
): Promise<ProfesionalesPaginados> {
  return solicitar<ProfesionalesPaginados>(() => httpClient.get("/profesionales", { ...opciones, params: query }));
}

export function obtenerProfesional(id: number, opciones: OpcionesPeticion = {}): Promise<Profesional> {
  return solicitar<Profesional>(() => httpClient.get(`/profesionales/${id}`, opciones));
}
