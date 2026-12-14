import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../src/App";
import { mockListadoProfesionalesVacio } from "../../utils/helpers-compartidos/mock-listado-profesionales";
import type { Profesional } from "../../../src/types/profesional.types";

const profesionalA: Profesional = {
  id: 5,
  nombre: "Ana",
  apellido: "García",
  dni: "30123456",
  email: "ana@civitas.test",
  telefono: "1112345678",
  matricula: "789012",
  especialidad: "Plomería",
};

const pantallas = [
  { ruta: "/profesionales", titulo: "Profesionales" },
  { ruta: "/profesionales/nueva", titulo: "Nuevo profesional" },
  { ruta: "/profesionales/5", titulo: "Detalle de profesional" },
  { ruta: "/profesionales/5/editar", titulo: "Editar profesional" },
];

const consulta = "?nombre=ana&especialidad=plom&page=2&limit=2&sortBy=id&order=desc";

function comprobarShellYMenu() {
  expect(screen.getByRole("banner")).toBeVisible();
  expect(screen.getByRole("contentinfo")).toBeVisible();

  const menu = screen.getByRole("navigation", { name: "Navegación principal" });
  expect(menu).toBeVisible();
  expect(
    within(menu).getByRole("link", { name: "Profesionales", current: "page" })
  ).toBeVisible();
  expect(within(menu).getAllByRole("link", { current: "page" })).toHaveLength(1);
}

describe("Rutas y navegación de Profesionales", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    mockListadoProfesionalesVacio([profesionalA]);
  });

  afterEach(() => vi.unstubAllGlobals());

  it.each(pantallas)("abre $ruta con el shell y la sección activa", async ({ ruta, titulo }) => {
    window.history.replaceState(null, "", ruta);

    render(<App />);

    if (ruta.endsWith("/editar")) {
      await screen.findByRole("form", { name: "Editar profesional" });
    }

    expect(
      within(screen.getByRole("main")).getByRole("heading", { name: titulo, level: 1 })
    ).toBeVisible();
    comprobarShellYMenu();
  });

  it.each([
    {
      origen: "/profesionales",
      enlace: "Nuevo profesional",
      destino: "/profesionales/nueva",
      titulo: "Nuevo profesional",
    },
    {
      origen: "/profesionales/nueva",
      enlace: "Volver al listado",
      destino: "/profesionales",
      titulo: "Profesionales",
    },
    {
      origen: "/profesionales/5",
      enlace: "Editar profesional",
      destino: "/profesionales/5/editar",
      titulo: "Editar profesional",
    },
    {
      origen: "/profesionales/5/editar",
      enlace: "Cancelar",
      destino: "/profesionales/5",
      titulo: "Detalle de profesional",
    },
    {
      origen: "/profesionales/5",
      enlace: "Volver al listado",
      destino: "/profesionales",
      titulo: "Profesionales",
    },
  ])(
    "navega de $origen a $destino conservando la consulta del listado",
    async ({ origen, enlace, destino, titulo }) => {
      const user = userEvent.setup();
      window.history.replaceState(null, "", `${origen}${consulta}`);

      render(<App />);

      if (origen.endsWith("/editar")) {
        await screen.findByRole("form", { name: "Editar profesional" });
      }

      const main = screen.getByRole("main");
      const link = await within(main).findByRole("link", { name: enlace });
      expect(link).toHaveAttribute("href", `${destino}${consulta}`);

      await user.click(link);

      expect(window.location.pathname).toBe(destino);
      expect(window.location.search).toBe(consulta);
      if (destino.endsWith("/editar")) {
        await screen.findByRole("form", { name: "Editar profesional" });
      }
      expect(
        await within(main).findByRole("heading", { name: titulo, level: 1 })
      ).toBeVisible();
      comprobarShellYMenu();
    }
  );
});