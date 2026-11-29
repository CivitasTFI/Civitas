import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

const html = /^text\/html\b/i;
const json = /^application\/json\b/i;
const javascript = /^(?:text|application)\/(?:javascript|ecmascript)\b/i;
const css = /^text\/css\b/i;

async function consultar(url, estado, tipo) {
  const respuesta = await fetch(url, {
    method: "GET",
    redirect: "manual",
    signal: AbortSignal.timeout(60_000),
  });
  const contenido = respuesta.headers.get("content-type") ?? "";

  assert.equal(
    respuesta.status,
    estado,
    `${url}: HTTP ${respuesta.status}, se esperaba ${estado}.`,
  );
  assert.match(contenido, tipo, `${url}: Content-Type inesperado (${contenido || "ausente"}).`);
  return respuesta;
}

function resolverRecursos(htmlPagina, patron, pagina, extension) {
  const urls = Array.from(
    htmlPagina.matchAll(patron),
    ([, referencia]) => new URL(referencia, pagina),
  );
  const recursos = urls
    .filter((url) => url.origin === pagina.origin && url.pathname.endsWith(extension))
    .map((url) => url.href);

  assert.ok(recursos.length > 0, `${pagina}: falta un recurso local ${extension}.`);
  return [...new Set(recursos)].sort();
}

async function leerPagina(url) {
  const respuesta = await consultar(url, 200, html);
  const contenido = await respuesta.text();
  assert.match(
    contenido,
    /<div\b[^>]*\sid\s*=\s*["']root["']/i,
    `${url}: falta el contenedor de React.`,
  );

  const scripts =
    /<script\b(?=[^>]*\stype\s*=\s*["']module["'])[^>]*\ssrc\s*=\s*["']([^"']+)["']/gi;
  const estilos =
    /<link\b(?=[^>]*\srel\s*=\s*["']stylesheet["'])[^>]*\shref\s*=\s*["']([^"']+)["']/gi;

  return {
    scripts: resolverRecursos(contenido, scripts, url, ".js"),
    estilos: resolverRecursos(contenido, estilos, url, ".css"),
  };
}

async function verificarDespliegue(base) {
  const home = await leerPagina(new URL("/", base));
  console.log("OK Home devuelve el HTML de Civitas con referencias al bundle y a los estilos.");

  const salud = await consultar(new URL("/api/health", base), 200, json);
  const estado = await salud.json();
  assert.equal(estado?.success, true, "/api/health: se esperaba success: true.");
  assert.equal(
    estado?.data?.status,
    "Funcionando correctamente",
    "/api/health: estado inesperado.",
  );
  const idRender = salud.headers.get("rndr-id");
  assert.ok(idRender?.trim(), "/api/health: falta Rndr-Id para comprobar el reenvío a Render.");
  console.log(`OK /api/health devuelve el JSON de Civitas. Rndr-Id ${idRender}.`);

  const rutaInterna = "/unidades/1/editar";
  const paginaInterna = await leerPagina(new URL(rutaInterna, base));
  assert.deepEqual(
    paginaInterna,
    home,
    `${rutaInterna}: los recursos no coinciden con los de Home.`,
  );
  console.log(`OK ${rutaInterna} sirve la misma aplicación.`);

  const rutaInexistente = `/api/__deployment_smoke__?probe=${randomUUID()}`;
  const inexistente = await consultar(new URL(rutaInexistente, base), 404, json);
  const error = await inexistente.json();
  assert.equal(error?.success, false, "El 404 de la API debe indicar success: false.");
  assert.equal(
    error?.error?.code,
    "NOT_FOUND",
    "El 404 debe usar el código NOT_FOUND del backend.",
  );
  assert.equal(error?.error?.message, `Ruta no encontrada: GET ${rutaInexistente}`);
  console.log("OK El 404 de la API devuelve JSON y conserva la ruta y el parámetro.");

  const recursos = [
    ...home.scripts.map((url) => [url, javascript]),
    ...home.estilos.map((url) => [url, css]),
  ];
  await Promise.all(
    recursos.map(async ([url, tipo]) => {
      const respuesta = await consultar(url, 200, tipo);
      assert.ok((await respuesta.text()).trim(), `${url}: el recurso está vacío.`);
    }),
  );
  console.log("OK Los recursos JavaScript y CSS se descargan con sus tipos correctos.");
}

try {
  const entrada = process.argv[2];
  assert.ok(entrada, "Uso: node tests/deploy/vercel-smoke.mjs <url-del-despliegue>");
  const base = new URL(entrada);
  assert.ok(["http:", "https:"].includes(base.protocol), "La URL debe usar HTTP o HTTPS.");
  await verificarDespliegue(base);
} catch (error) {
  console.error("Falló el smoke test de Vercel.", error.message);
  process.exitCode = 1;
}
