import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { setTimeout } from "node:timers/promises";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));

function docker(args) {
  return execFileSync("docker", args, {
    cwd: root,
    encoding: "utf8",
    timeout: 300_000,
    maxBuffer: 8 * 1024 * 1024,
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}

async function eventually(check, message) {
  const deadline = Date.now() + 15_000;
  let lastError;
  do {
    try {
      return await check();
    } catch (error) {
      lastError = error;
    }
    await setTimeout(250);
  } while (Date.now() < deadline);
  throw new Error(message, { cause: lastError });
}

async function getJson(base, path) {
  const response = await fetch(`${base}${path}`, { signal: AbortSignal.timeout(4_000) });
  assert.equal(response.status, 200, `${path} debe responder 200`);
  return response.json();
}

async function checkRoutes(base) {
  for (const path of ["/api/health", "/health"]) {
    assert.deepEqual(await getJson(base, path), {
      success: true,
      data: { status: "Funcionando correctamente" },
    });
  }

  const listado = await getJson(base, "/api/unidades?consorcio_id=1&page=2&limit=1&sortBy=id&order=desc");
  assert.deepEqual(listado, {
    success: true,
    data: {
      data: [{ id: 1, piso_dpto: "3° A", consorcio_id: 1 }],
      meta: { page: 2, limit: 1, total: 2, totalPages: 2 },
    },
  });

  const busqueda = await getJson(base, "/api/unidades?piso_dpto=%20b%20");
  assert.deepEqual(busqueda.data.data, [{ id: 2, piso_dpto: "5° B", consorcio_id: 1 }]);
  assert.equal(busqueda.data.meta.total, 1);
  assert.deepEqual(await getJson(base, "/api/unidades/2"), {
    success: true,
    data: { id: 2, piso_dpto: "5° B", consorcio_id: 1 },
  });

  const spa = await fetch(`${base}/unidades/2/editar`, { signal: AbortSignal.timeout(4_000) });
  assert.equal(spa.status, 200);
  assert.match(spa.headers.get("content-type"), /text\/html/);
  const html = await spa.text();
  assert.match(html, /<div id="root">/);
  const script = html.match(/src="(\/assets\/[^\"]+\.js)"/);
  assert.ok(script, "El HTML debe enlazar el JavaScript compilado");
  const asset = await fetch(`${base}${script[1]}`, { signal: AbortSignal.timeout(4_000) });
  assert.equal(asset.status, 200);
  assert.match(asset.headers.get("content-type"), /javascript/);
  await asset.arrayBuffer();
}

test("Nginx recupera la API al cambiar la IP del backend sin recargarse", async (t) => {
  const prefix = `civitas-nginx-test-${randomUUID().slice(0, 8)}`;
  const network = `${prefix}-net`;
  const backendImage = `${prefix}-backend`;
  const frontendImage = `${prefix}-frontend`;
  const backend = `${prefix}-original`;
  const replacement = `${prefix}-replacement`;
  const frontend = `${prefix}-proxy`;
  const containers = new Set();
  const images = [];
  let networkCreated = false;

  t.after(() => {
    const failures = [];
    const clean = (args) => {
      try { docker(args); } catch (error) { failures.push(error); }
    };
    for (const name of [...containers].reverse()) clean(["rm", "--force", name]);
    if (networkCreated) clean(["network", "rm", network]);
    for (const image of images) clean(["image", "rm", image]);
    assert.equal(failures.length, 0, `Falló la limpieza de la prueba: ${failures.map(String).join("; ")}`);
  });

  for (const [file, image] of [["backend/Dockerfile", backendImage], ["frontend/Dockerfile", frontendImage]]) {
    console.log(`Construyendo ${file} (production)...`);
    docker(["build", "--quiet", "--target", "production", "--file", file, "--tag", image, "."]);
    images.push(image);
  }

  docker(["network", "create", network]);
  networkCreated = true;
  const startBackend = (name) => {
    docker(["create", "--name", name, "--network", network, "--network-alias", "backend", backendImage]);
    containers.add(name);
    docker(["start", name]);
  };
  const ipOf = (name) => docker(["inspect", "--format", "{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}", name]);

  startBackend(backend);
  docker(["create", "--name", frontend, "--network", network,
    "--publish", "127.0.0.1::80", frontendImage]);
  containers.add(frontend);
  docker(["start", frontend]);
  const base = `http://${docker(["port", frontend, "80/tcp"])}`;

  await eventually(() => getJson(base, "/api/health"), "La API inicial no quedó disponible a través de Nginx");
  await checkRoutes(base);
  console.log("Rutas iniciales, parámetros, SPA y assets: OK.");

  // Arrancar el reemplazo primero garantiza una IP distinta sin fijar subredes.
  const originalIp = ipOf(backend);
  startBackend(replacement);
  const replacementIp = ipOf(replacement);
  assert.notEqual(replacementIp, originalIp, "La prueba debe cambiar realmente la IP del backend");
  await eventually(() => docker(["exec", replacement, "node", "-e",
    "fetch('http://127.0.0.1:3000/health').then(r => { if (!r.ok) process.exit(1); }).catch(() => process.exit(1));",
  ]), "El backend de reemplazo no quedó disponible");

  docker(["rm", "--force", backend]);
  containers.delete(backend);
  console.log(`Backend reemplazado: ${originalIp} -> ${replacementIp}. Nginx sigue ejecutándose sin reload.`);

  await eventually(() => getJson(base, "/api/health"),
    "Nginx no recuperó la API en 15 segundos después del cambio de IP del backend");
  await checkRoutes(base);
});
