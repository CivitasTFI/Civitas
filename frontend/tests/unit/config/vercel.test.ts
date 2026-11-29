// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type ConfiguracionVercel = {
  rewrites: { source: string; destination: string }[];
  redirects?: unknown[];
  cleanUrls?: boolean;
  trailingSlash?: boolean;
};

const archivo = new URL("../../../vercel.json", import.meta.url);
const config = JSON.parse(readFileSync(archivo, "utf8")) as ConfiguracionVercel;
const api = "/api/:path*";
const spa = "/(.*)";

describe("Configuración de Vercel", () => {
  it("reenvía la API a Render por HTTPS y conserva el prefijo y el resto de la ruta", () => {
    const regla = config.rewrites.find(({ source }) => source === api);

    expect(regla?.destination).toBe("https://civitas-api-75xq.onrender.com/api/:path*");
  });

  it("resuelve el proxy antes del fallback a index.html", () => {
    expect(config.rewrites.map(({ source }) => source)).toEqual([api, spa]);
    expect(config.rewrites[1]?.destination).toBe("/index.html");
  });

  it("mantiene los rewrites sin condiciones ni directivas que alteren el recorrido", () => {
    expect(config).not.toHaveProperty("routes");
    expect(config.redirects ?? []).toEqual([]);
    expect(config.cleanUrls).not.toBe(true);
    expect(config.trailingSlash).not.toBe(true);

    for (const regla of config.rewrites) {
      expect(Object.keys(regla).sort()).toEqual(["destination", "source"]);
    }
  });
});
