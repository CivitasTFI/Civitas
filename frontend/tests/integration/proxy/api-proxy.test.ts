// @vitest-environment node
import { createServer as createHttpServer, type Server } from "node:http";
import { createServer, type ViteDevServer } from "vite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import viteConfig from "../../../vite.config";

describe("proxy de desarrollo de la API", () => {
  let backend: Server;
  let vite: ViteDevServer | undefined;
  let origin: string;

  beforeAll(async () => {
    backend = createHttpServer(async (req, res) => {
      const chunks: Buffer[] = [];
      for await (const chunk of req) chunks.push(Buffer.from(chunk));
      res.setHeader("Content-Type", "application/json");
      if (req.url === "/api/unidades/999") {
        res.writeHead(404).end(JSON.stringify({ success: false, error: { code: "NOT_FOUND" } }));
        return;
      }
      res.writeHead(req.method === "POST" ? 201 : 200).end(JSON.stringify({
        method: req.method,
        url: req.url,
        body: Buffer.concat(chunks).toString(),
      }));
    });
    await new Promise<void>((resolve) => backend.listen(0, "127.0.0.1", resolve));
    const address = backend.address();
    if (!address || typeof address === "string") throw new Error("El backend de prueba no abrió un puerto");
    vi.stubEnv("API_PROXY_TARGET", `http://127.0.0.1:${address.port}`);
    const config = viteConfig({ command: "serve", mode: "test" });
    vite = await createServer({
      ...config,
      configFile: false,
      plugins: [],
      appType: "custom",
      server: { ...config.server, host: "127.0.0.1", port: 0, watch: null, hmr: false },
    });
    await vite.listen();
    const viteAddress = vite.httpServer?.address();
    if (!viteAddress || typeof viteAddress === "string") throw new Error("Vite no abrió un puerto");
    origin = `http://127.0.0.1:${viteAddress.port}`;
  });

  afterAll(async () => {
    try {
      await vite?.close();
      if (backend?.listening) {
        await new Promise<void>((resolve, reject) => backend.close((error) => error ? reject(error) : resolve()));
      }
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("conserva el prefijo /api y la consulta codificada al reenviar", async () => {
    const query = new URLSearchParams({ piso_dpto: "3° A & B", page: "2" }).toString();
    const response = await fetch(`${origin}/api/unidades?${query}`);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ method: "GET", url: `/api/unidades?${query}`, body: "" });
  });

  it("conserva el método, el cuerpo y el estado de una escritura", async () => {
    const body = JSON.stringify({ piso_dpto: "2° A", consorcio_id: 1 });
    const response = await fetch(`${origin}/api/unidades`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body,
    });
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ method: "POST", url: "/api/unidades", body });
  });

  it("conserva un error JSON del backend sin convertirlo en HTML", async () => {
    const response = await fetch(`${origin}/api/unidades/999`);
    expect(response.status).toBe(404);
    expect(response.headers.get("Content-Type")).toContain("application/json");
    expect(await response.json()).toEqual({ success: false, error: { code: "NOT_FOUND" } });
  });

  it("no reenvía rutas ajenas al prefijo /api/", async () => {
    const response = await fetch(`${origin}/apiario`);
    expect(response.status).toBe(404);
    expect(response.headers.get("Content-Type")).not.toContain("application/json");
  });
});
