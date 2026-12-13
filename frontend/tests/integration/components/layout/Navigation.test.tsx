import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../../src/App";
import { mockListadoUnidadesVacio } from "../../../utils/helpers-compartidos/mock-listado-unidades";

const enlaces = [
  { nombre: "Inicio", ruta: "/", titulo: "Civitas" },
  { nombre: "Consorcios", ruta: "/consorcios", titulo: "Consorcios" },
  {
    nombre: "Unidades funcionales",
    ruta: "/unidades",
    titulo: "Unidades funcionales",
  },
  { nombre: "Residentes", ruta: "/residentes", titulo: "Residentes" },
  { nombre: "Profesionales", ruta: "/profesionales", titulo: "Profesionales" },
  { nombre: "Reclamos", ruta: "/reclamos", titulo: "Reclamos" },
  { nombre: "Perfil", ruta: "/perfil", titulo: "Perfil" },
];

describe("Menú de navegación principal", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    mockListadoUnidadesVacio();
  });

  afterEach(() => vi.unstubAllGlobals());

  it.each([...enlaces.map(({ ruta }) => ruta), "/seccion-inexistente"])(
    "muestra los enlaces del menú en %s",
    (ruta) => {
      window.history.replaceState(null, "", ruta);

      render(<App />);

      const menu = screen.getByRole("navigation", {
        name: "Navegación principal",
      });

      expect(menu).toBeVisible();

      for (const enlace of enlaces) {
        const link = within(menu).getByRole("link", {
          name: enlace.nombre,
        });

        expect(link).toBeVisible();
        expect(link).toHaveAttribute("href", enlace.ruta);
      }
    }
  );

  it.each(enlaces)(
    "permite navegar a $nombre y marca su enlace como activo",
    async ({ nombre, ruta, titulo }) => {
      const user = userEvent.setup();
      window.history.replaceState(null, "", "/seccion-inexistente");

      render(<App />);

      const menu = screen.getByRole("navigation", {
        name: "Navegación principal",
      });

      await user.click(
        within(menu).getByRole("link", { name: nombre })
      );

      expect(
        await screen.findByRole("heading", { name: titulo, level: 1 })
      ).toBeVisible();
      expect(window.location.pathname).toBe(ruta);
      expect(
        within(menu).getByRole("link", {
          name: nombre,
          current: "page",
        })
      ).toBeVisible();
      expect(within(menu).getAllByRole("link", { current: "page" })).toHaveLength(
        1
      );
    }
  );

  it("actualiza el enlace activo al cambiar de sección", async () => {
    const user = userEvent.setup();

    render(<App />);

    const menu = screen.getByRole("navigation", {
      name: "Navegación principal",
    });
    const inicio = within(menu).getByRole("link", { name: "Inicio" });
    const unidades = within(menu).getByRole("link", {
      name: "Unidades funcionales",
    });
    const perfil = within(menu).getByRole("link", { name: "Perfil" });

    expect(inicio).toHaveAttribute("aria-current", "page");

    await user.click(unidades);

    expect(unidades).toHaveAttribute("aria-current", "page");
    expect(inicio).not.toHaveAttribute("aria-current");

    await user.click(perfil);

    expect(perfil).toHaveAttribute("aria-current", "page");
    expect(unidades).not.toHaveAttribute("aria-current");
    expect(within(menu).getAllByRole("link", { current: "page" })).toHaveLength(1);
  });

  it("no marca ninguna sección como activa en una ruta inexistente", () => {
    window.history.replaceState(null, "", "/seccion-inexistente");

    render(<App />);

    const menu = screen.getByRole("navigation", {
      name: "Navegación principal",
    });

    expect(within(menu).queryAllByRole("link", { current: "page" })).toHaveLength(
      0
    );
  });

  it("conecta el modo residente con su portal, los avisos y el formulario de reclamos", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.selectOptions(screen.getByRole("combobox", { name: "Seleccionar modo de vista" }), "residente");
    const menu = screen.getByRole("navigation", { name: "Navegación principal" });
    const principal = within(screen.getByRole("main"));
    await user.click(within(menu).getByRole("link", { name: "Mi Panel" }));
    expect(await principal.findByRole("heading", { name: /Hola, Alex/i })).toBeVisible();

    await user.click(principal.getByRole("link", { name: /Comunidad & Avisos/i }));
    expect(await principal.findByRole("heading", { name: "Comunidad y avisos" })).toBeVisible();

    await user.click(within(menu).getByRole("link", { name: "Mi Panel" }));
    await user.click(await principal.findByRole("link", { name: /Nuevo Reclamo/i }));
    expect(await principal.findByRole("heading", { name: "Nuevo reclamo" })).toBeVisible();
    expect(within(menu).getByRole("link", { name: "Reclamos", current: "page" })).toBeVisible();
  });

  /* --- NUEVA COBERTURA: SELECTOR DE CONSORCIOS --- */
  describe("Selector desplegable de consorcio", () => {
    it("interactúa correctamente abriendo y cerrando la lista de consorcios activos", async () => {
      const user = userEvent.setup();
      render(<App />);

      const dropdownButton = screen.getByTitle("Consorcio Las Luces - Lote 12");
      expect(dropdownButton).toBeVisible();

      expect(screen.queryByText("Consorcios Activos")).not.toBeInTheDocument();

      // Abrimos el dropdown
      await user.click(dropdownButton);
      expect(screen.getByText("Consorcios Activos")).toBeVisible();

      // Obtenemos los botones y hacemos click en el segundo (la opción del menú)
      const consorcioButtons = screen.getAllByRole("button", {
        name: /Consorcio Las Luces - Lote 12/i,
      });
      const consorcioOption = consorcioButtons[1]; // Opción desplegada

      await user.click(consorcioOption);
      expect(screen.queryByText("Consorcios Activos")).not.toBeInTheDocument();
    });
  });

  /* --- NUEVA COBERTURA: COMPORTAMIENTO MÓVIL Y TOGGLE --- */
  describe("Navegación Móvil (Responsive)", () => {
    it("alterna el menú desplegable en pantallas pequeñas al hacer clic en el botón flotante", async () => {
      const user = userEvent.setup();
      render(<App />);

      const mobileToggle = screen.getByRole("button", {
        name: "Abrir menú de navegación",
      });
      expect(mobileToggle).toBeInTheDocument();
      expect(mobileToggle).toHaveAttribute("aria-expanded", "false");

      await user.click(mobileToggle);
      expect(mobileToggle).toHaveAttribute("aria-expanded", "true");
      expect(mobileToggle).toHaveAccessibleName("Cerrar menú de navegación");

      await user.click(mobileToggle);
      expect(mobileToggle).toHaveAttribute("aria-expanded", "false");
    });
  });

  describe("URLs con barra final", () => {
    it.each(enlaces.filter(({ ruta }) => ruta !== "/"))(
      "mantiene activo $nombre al abrir $ruta con barra final",
      async ({ nombre, ruta, titulo }) => {
        window.history.replaceState(null, "", `${ruta}/`);

        render(<App />);

        expect(
          await screen.findByRole("heading", { name: titulo, level: 1 })
        ).toBeVisible();

        const menu = screen.getByRole("navigation", {
          name: "Navegación principal",
        });

        expect(within(menu).getByRole("link", { name: nombre })).toHaveAttribute(
          "aria-current",
          "page"
        );
        expect(
          within(menu).getAllByRole("link", { current: "page" })
        ).toHaveLength(1);
      }
    );

    it("conserva los parámetros y el fragmento al activar la sección", async () => {
      window.history.replaceState(null, "", "/perfil/?origen=menu#datos");

      render(<App />);

      expect(
        await screen.findByRole("heading", { name: "Perfil", level: 1 })
      ).toBeVisible();
      expect(window.location.search).toBe("?origen=menu");
      expect(window.location.hash).toBe("#datos");

      const menu = screen.getByRole("navigation", {
        name: "Navegación principal",
      });

      expect(within(menu).getByRole("link", { name: "Perfil" })).toHaveAttribute(
        "aria-current",
        "page"
      );
      expect(within(menu).getAllByRole("link", { current: "page" })).toHaveLength(
        1
      );
    });

    it.each(["/perfil/no-existe/", "/consorcios/no-existe/seccion/"])(
      "mantiene el error y ningún enlace activo al abrir %s",
      async (ruta) => {
        window.history.replaceState(null, "", ruta);

        render(<App />);

        expect(
          await screen.findByRole("heading", {
            name: "Página no encontrada",
            level: 1,
          })
        ).toBeVisible();

        const menu = screen.getByRole("navigation", {
          name: "Navegación principal",
        });

        expect(
          within(menu).queryAllByRole("link", { current: "page" })
        ).toHaveLength(0);
      }
    );
  });
});
