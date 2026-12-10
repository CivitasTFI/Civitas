import { MockReclamoRepository } from "./mock-reclamo.repository";
import { MockUnidadFuncionalRepository } from "./mock-unidad-funcional.repository";
import { MockConsorcioRepository } from "./mock-consorcio.repository";

export const reclamoRepository = new MockReclamoRepository();
export const unidadFuncionalRepository = new MockUnidadFuncionalRepository();
export const consorcioRepository = new MockConsorcioRepository();

let escrituraPendiente = Promise.resolve();

// Mantiene juntas la comprobación del vínculo y la escritura en memoria.
export function ejecutarEscrituraReclamoUnidad<T>(
  escribir: () => Promise<T>,
): Promise<T> {
  const resultado = escrituraPendiente.then(escribir);
  escrituraPendiente = resultado.then(() => undefined, () => undefined);
  return resultado;
}
