import personasRaw from "../mocks/persona.json";
import consorciosRaw from "../mocks/consorcio.json";
import unidadesFuncionalesRaw from "../mocks/unidad-funcional.json";
import residentesRaw from "../mocks/residente.json";
import administradoresRaw from "../mocks/administrador.json";
import profesionalesRaw from "../mocks/profesional.json";
import reclamosRaw from "../mocks/reclamo.json";
import presupuestosRaw from "../mocks/presupuesto.json";
import residentesUnidadesRaw from "../mocks/residentes-unidades.json";
import administracionConsorcioRaw from "../mocks/administracion-consorcio.json";

import type { Persona } from "../types/entities/persona.types";
import type { Consorcio } from "../types/entities/consorcio.types";
import type { UnidadFuncional } from "../types/entities/unidad-funcional.types";
import type { Residente } from "../types/entities/residente.types";
import type { Administrador } from "../types/entities/administrador.types";
import type { Profesional } from "../types/entities/profesional.types";
import type { Reclamo } from "../types/entities/reclamo.types";
import type { Presupuesto } from "../types/entities/presupuesto.types";
import type { ResidentesUnidades } from "../types/entities/entities-relations/residentes-unidades.types";
import type { AdministracionConsorcio } from "../types/entities/entities-relations/administracion-consorcio.types";

import { asMock, withDates } from "../utils/mock-load";

export const personas: Persona[] = asMock<Persona>(personasRaw);
export const consorcios: Consorcio[] = asMock<Consorcio>(consorciosRaw);
export const unidadesFuncionales: UnidadFuncional[] =
  asMock<UnidadFuncional>(unidadesFuncionalesRaw);
export const residentes: Residente[] = asMock<Residente>(residentesRaw);
export const administradores: Administrador[] =
  asMock<Administrador>(administradoresRaw);
export const profesionales: Profesional[] =
  asMock<Profesional>(profesionalesRaw);

export const reclamos: Reclamo[] = withDates(asMock<Reclamo>(reclamosRaw), [
  "fecha_creacion",
]);

export const presupuestos: Presupuesto[] = withDates(
  asMock<Presupuesto>(presupuestosRaw),
  ["fecha_emision"]
);

export const residentesUnidades: ResidentesUnidades[] =
  asMock<ResidentesUnidades>(residentesUnidadesRaw);

export const administracionConsorcio: AdministracionConsorcio[] = withDates(
  asMock<AdministracionConsorcio>(administracionConsorcioRaw),
  ["fecha_inicio"]
);
