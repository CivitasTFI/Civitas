import { render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../../src/App";
import { mockListadoUnidadesVacio } from "../../../utils/helpers-compartidos/mock-listado-unidades";

describe("Layout global de la aplicación", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    mockListadoUnidadesVacio();
  });

  afterEach(() => vi.unstubAllGlobals());

  it.each([
    { ruta: "/", titulo: "Civitas" },
    { ruta: "/consorcios", titulo: "Consorcios" },
    { ruta: "/unidades", titulo: "Unidades funcionales" },
    { ruta: "/residentes", titulo: "Residentes" },
    { ruta: "/profesionales", titulo: "Profesionales" },
    { ruta: "/reclamos", titulo: "Reclamos" },
    { ruta: "/perfil", titulo: "Perfil" },
    { ruta: "/seccion-inexistente", titulo: "Página no encontrada" },
  ])(
    "muestra el header, la marca, el contenido y el footer en $ruta",
    ({ ruta, titulo }) => {
      window.history.replaceState(null, "", ruta);

      render(<App />);

      const header = screen.getByRole("banner");
      const main = screen.getByRole("main");
      const footer = screen.getByRole("contentinfo");

      expect(header).toBeVisible();
      expect(within(header).getByText("Civitas", { exact: true })).toBeVisible();
      expect(
        within(main).getByRole("heading", { name: titulo, level: 1 })
      ).toBeVisible();
      expect(footer).toBeVisible();
      expect(footer).toHaveTextContent("Civitas");
    }
  );
});
