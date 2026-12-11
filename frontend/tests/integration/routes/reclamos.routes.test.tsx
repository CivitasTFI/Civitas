import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../src/App";
import { instalarMockHttpClient, type PeticionHttpSimulada } from "../../utils/helpers-compartidos/mock-http-client";

const reclamosMock = [
  {
    id: 1,
    titulo: "Filtración en techo",
    descripcion: "Humedad en el living",
    estado: "Abierto",
    fecha_creacion: "2026-10-15T12:00:00.000Z",
    consorcio_id: 1,
    unidad_funcional_id: 1,
    tipo_reclamo: "Mantenimiento",
  },
  {
    id: 2,
    titulo: "Ruidos molestos",
    descripcion: "Música alta después de las 23 hs",
    estado: "En Tramite Admin",
    fecha_creacion: "2026-10-20T12:00:00.000Z",
    consorcio_id: 1,
    unidad_funcional_id: 1,
    tipo_reclamo: "Convivencia",
  },
];

const pantallas = [
  { ruta: "/reclamos", titulo: "Reclamos" },
  { ruta: "/reclamos/nuevo", titulo: "Nuevo reclamo" },
  { ruta: "/reclamos/1", titulo: "Detalle de reclamo" },
  { ruta: "/reclamos/1/editar", titulo: "Editar reclamo" },
];

const consulta = "?estado=Abierto&unidad_funcional_id=1&page=2&limit=2";
const httpMock = vi.fn<PeticionHttpSimulada>();

function comprobarShellYMenu(rutaActual?: string) {
  expect(screen.getByRole("banner")).toBeVisible();
  expect(screen.getByRole("contentinfo")).toBeVisible();

  const menu = screen.getByRole("navigation", { name: "Navegación principal" });
  expect(menu).toBeVisible();

  const linkReclamos = within(menu).getByRole("link", { name: "Reclamos" });
  expect(linkReclamos).toBeVisible();

  if (rutaActual === "/reclamos") {
    expect(linkReclamos).toHaveAttribute("aria-current", "page");
    expect(within(menu).getAllByRole("link", { current: "page" })).toHaveLength(1);
  }
}

describe("Rutas y navegación de Reclamos", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    vi.stubEnv("DEV", true);
    vi.stubEnv("PROD", false);
    httpMock.mockReset();
    httpMock.mockImplementation(async (input) => {
      const pathname = new URL(String(input), window.location.origin).pathname;
      if (pathname === "/api/reclamos/1") {
        return Response.json({ success: true, data: reclamosMock[0] });
      }
      if (pathname === "/api/reclamos/2") {
        return Response.json({ success: true, data: reclamosMock[1] });
      }
      return Response.json({
        success: true,
        data: {
          data: reclamosMock,
          meta: { page: 2, limit: 2, total: 4, totalPages: 2 },
        },
      });
    });
    instalarMockHttpClient(httpMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it.each(pantallas)("abre $ruta con el shell y la sección activa", async ({ ruta, titulo }) => {
    window.history.replaceState(null, "", ruta);

    render(<App />);

    if (ruta.endsWith("/editar")) {
      await screen.findByRole("form", { name: "Editar reclamo" });
    }

    expect(
      await within(screen.getByRole("main")).findByRole("heading", { name: titulo, level: 1 })
    ).toBeVisible();
    comprobarShellYMenu();
  });

  it.each(pantallas)(
    "normaliza la barra final de $ruta y conserva la consulta y el fragmento",
    async ({ ruta, titulo }) => {
      window.history.replaceState(null, "", `${ruta}/${consulta}#contenido`);

      render(<App />);

      if (ruta.endsWith("/editar")) {
        await screen.findByRole("form", { name: "Editar reclamo" });
      }

      expect(
        await within(screen.getByRole("main")).findByRole("heading", {
          name: titulo,
          level: 1,
        })
      ).toBeVisible();
      expect(window.location.pathname).toBe(ruta);
      expect(window.location.search).toBe(consulta);
      expect(window.location.hash).toBe("#contenido");
      comprobarShellYMenu();
    }
  );

  it.each([
    {
      origen: "/reclamos",
      enlace: "Nuevo Reclamo",
      destino: "/reclamos/nuevo",
      titulo: "Nuevo reclamo",
    },
    {
      origen: "/reclamos/nuevo",
      enlace: "Volver al listado",
      destino: "/reclamos",
      titulo: "Reclamos",
    },
    {
      origen: "/reclamos/1",
      enlace: "Editar reclamo",
      destino: "/reclamos/1/editar",
      titulo: "Editar reclamo",
    },
    {
      origen: "/reclamos/2",
      enlace: "Editar reclamo",
      destino: "/reclamos/2/editar",
      titulo: "Editar reclamo",
    },
    {
      origen: "/reclamos/1/editar",
      enlace: "Volver al detalle",
      destino: "/reclamos/1",
      titulo: "Detalle de reclamo",
    },
    {
      origen: "/reclamos/1",
      enlace: "Volver al listado",
      destino: "/reclamos",
      titulo: "Reclamos",
    },
  ])(
    "navega de $origen a $destino conservando la consulta del listado",
    async ({ origen, enlace, destino, titulo }) => {
      const user = userEvent.setup();
      window.history.replaceState(null, "", `${origen}${consulta}`);

      render(<App />);

      if (origen.endsWith("/editar")) {
        await screen.findByRole("form", { name: "Editar reclamo" });
      }

      const main = screen.getByRole("main");
      const link = await within(main).findByRole("link", { name: enlace });
      expect(link).toHaveAttribute("href", `${destino}${consulta}`);

      await user.click(link);

      expect(window.location.pathname).toBe(destino);
      expect(window.location.search).toBe(consulta);
      if (destino.endsWith("/editar")) {
        await screen.findByRole("form", { name: "Editar reclamo" });
      }
      expect(
        await within(main).findByRole("heading", { name: titulo, level: 1 })
      ).toBeVisible();
      comprobarShellYMenu();
    }
  );

  it.each(["/reclamos-extra", "/reclamos/1/otra-seccion"])(
    "mantiene la página de error y ningún enlace activo para %s",
    (ruta) => {
      window.history.replaceState(null, "", ruta);

      render(<App />);

      expect(
        within(screen.getByRole("main")).getByRole("heading", {
          name: "Página no encontrada",
          level: 1,
        })
      ).toBeVisible();
      const menu = screen.getByRole("navigation", { name: "Navegación principal" });
      expect(within(menu).queryAllByRole("link", { current: "page" })).toHaveLength(0);
    }
  );
});
