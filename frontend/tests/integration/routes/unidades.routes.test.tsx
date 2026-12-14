import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../src/App";
import { mockListadoUnidadesVacio } from "../../utils/helpers-compartidos/mock-listado-unidades";

const pantallas = [
  { ruta: "/unidades", titulo: "Unidades funcionales" },
  { ruta: "/unidades/nueva", titulo: "Nueva unidad funcional" },
  { ruta: "/unidades/1", titulo: "Detalle de unidad funcional" },
  { ruta: "/unidades/1/editar", titulo: "Editar unidad funcional" },
];

const consulta = "?piso_dpto=A&consorcio_id=1&page=2&limit=2";

function comprobarShellYMenu() {
  expect(screen.getByRole("banner")).toBeVisible();
  expect(screen.getByRole("contentinfo")).toBeVisible();

  const menu = screen.getByRole("navigation", { name: "Navegación principal" });
  expect(menu).toBeVisible();
  expect(
    within(menu).getByRole("link", { name: "Unidades funcionales", current: "page" })
  ).toBeVisible();
  expect(within(menu).getAllByRole("link", { current: "page" })).toHaveLength(1);
}

describe("Rutas y navegación de Unidades Funcionales", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    mockListadoUnidadesVacio([
      { id: 1, piso_dpto: "3° A", consorcio_id: 1 },
      { id: 2, piso_dpto: "5° B", consorcio_id: 1 },
    ]);
  });

  afterEach(() => vi.unstubAllGlobals());

  it.each(pantallas)("abre $ruta con el shell y la sección activa", ({ ruta, titulo }) => {
    window.history.replaceState(null, "", ruta);

    render(<App />);

    expect(
      within(screen.getByRole("main")).getByRole("heading", { name: titulo, level: 1 })
    ).toBeVisible();
    comprobarShellYMenu();
  });

  it.each(pantallas)(
    "normaliza la barra final de $ruta y conserva la consulta y el fragmento",
    async ({ ruta, titulo }) => {
      window.history.replaceState(null, "", `${ruta}/${consulta}#contenido`);

      render(<App />);

      if (ruta.endsWith("/editar")) {
        await screen.findByRole("form", { name: "Editar unidad funcional" });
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
      origen: "/unidades",
      enlace: "Nueva unidad funcional",
      destino: "/unidades/nueva",
      titulo: "Nueva unidad funcional",
    },
    {
      origen: "/unidades/nueva",
      enlace: "Volver al listado",
      destino: "/unidades",
      titulo: "Unidades funcionales",
    },
    {
      origen: "/unidades/1",
      enlace: "Editar unidad",
      destino: "/unidades/1/editar",
      titulo: "Editar unidad funcional",
    },
    {
      origen: "/unidades/2",
      enlace: "Editar unidad",
      destino: "/unidades/2/editar",
      titulo: "Editar unidad funcional",
    },
    {
      origen: "/unidades/1/editar",
      enlace: "Cancelar",
      destino: "/unidades/1",
      titulo: "Detalle de unidad funcional",
    },
    {
      origen: "/unidades/1",
      enlace: "Volver al listado",
      destino: "/unidades",
      titulo: "Unidades funcionales",
    },
  ])(
    "navega de $origen a $destino conservando la consulta del listado",
    async ({ origen, enlace, destino, titulo }) => {
      const user = userEvent.setup();
      window.history.replaceState(null, "", `${origen}${consulta}`);

      render(<App />);

      if (origen.endsWith("/editar")) {
        await screen.findByRole("form", { name: "Editar unidad funcional" });
      }

      const main = screen.getByRole("main");
      const link = await within(main).findByRole("link", { name: enlace });
      expect(link).toHaveAttribute("href", `${destino}${consulta}`);

      await user.click(link);

      expect(window.location.pathname).toBe(destino);
      expect(window.location.search).toBe(consulta);
      if (destino.endsWith("/editar")) {
        await screen.findByRole("form", { name: "Editar unidad funcional" });
      }
      expect(
        await within(main).findByRole("heading", { name: titulo, level: 1 })
      ).toBeVisible();
      comprobarShellYMenu();
    }
  );

  it.each(["/unidades-extra", "/unidades/1/otra-seccion"])(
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
