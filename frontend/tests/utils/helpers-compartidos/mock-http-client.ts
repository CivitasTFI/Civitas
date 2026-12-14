import { AxiosError, AxiosHeaders, type AxiosResponse } from "axios";
import { afterEach } from "vitest";
import { httpClient } from "../../../src/services/http-client.service";

export type PeticionHttpSimulada = (url: string, opciones?: RequestInit) => Promise<Response>;

const adaptadorOriginal = httpClient.defaults.adapter;

// Simula únicamente el transporte: Axios conserva su serialización y sus errores.
export function instalarMockHttpClient(peticion: PeticionHttpSimulada): void {
  httpClient.defaults.adapter = async (config) => {
    const respuesta = await peticion(httpClient.getUri(config), {
      method: config.method?.toUpperCase(),
      body: config.data,
      signal: config.signal as AbortSignal | undefined,
    });
    const resultado: AxiosResponse = {
      data: await respuesta.text(),
      status: respuesta.status,
      statusText: respuesta.statusText,
      headers: AxiosHeaders.from(Object.fromEntries(respuesta.headers)),
      config,
    };

    if (config.validateStatus && !config.validateStatus(resultado.status)) {
      throw new AxiosError(
        `Request failed with status code ${resultado.status}`,
        resultado.status >= 500 ? AxiosError.ERR_BAD_RESPONSE : AxiosError.ERR_BAD_REQUEST,
        config,
        undefined,
        resultado,
      );
    }

    return resultado;
  };
}

afterEach(() => {
  httpClient.defaults.adapter = adaptadorOriginal;
});
