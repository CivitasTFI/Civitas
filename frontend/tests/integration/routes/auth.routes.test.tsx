import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import App from "../../../src/App";

const pantallas = [
  { ruta: "/login", titulo: "Iniciar sesión" },
  { ruta: "/registro", titulo: "Crear cuenta" },
  { ruta: "/recuperar-contrasena", titulo: "Recuperar contraseña" },
];

describe("Rutas y navegación de autenticación simulada", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
  });

  it.each(pantallas)(
    "permite abrir $ruta y conserva el shell compartido",
    ({ ruta, titulo }) => {
      window.history.replaceState(null, "", ruta);

      render(<App />);

      const main = screen.getByRole("main");

      expect(
        within(main).getByRole("heading", { name: titulo, level: 1 })
      ).toBeVisible();
      expect(screen.getByRole("banner")).toBeVisible();
      expect(screen.getByRole("contentinfo")).toBeVisible();
      expect(
        screen.getByRole("navigation", { name: "Navegación principal" })
      ).toBeVisible();
    }
  );

  it("permite llegar al login desde el acceso Ingresar del header", async () => {
    const user = userEvent.setup();

    render(<App />);

    const header = screen.getByRole("banner");
    const ingresar = within(header).getByRole("link", { name: "Ingresar" });

    expect(ingresar).toHaveAttribute("href", "/login");

    await user.click(ingresar);

    expect(window.location.pathname).toBe("/login");
    expect(
      await within(screen.getByRole("main")).findByRole("heading", {
        name: "Iniciar sesión",
        level: 1,
      })
    ).toBeVisible();
  });

  it.each([
    {
      origen: "/login",
      enlace: "Crear cuenta",
      destino: "/registro",
      titulo: "Crear cuenta",
    },
    {
      origen: "/login",
      enlace: "Olvidé mi contraseña",
      destino: "/recuperar-contrasena",
      titulo: "Recuperar contraseña",
    },
    {
      origen: "/registro",
      enlace: "Volver a iniciar sesión",
      destino: "/login",
      titulo: "Iniciar sesión",
    },
    {
      origen: "/recuperar-contrasena",
      enlace: "Volver a iniciar sesión",
      destino: "/login",
      titulo: "Iniciar sesión",
    },
  ])(
    "permite navegar de $origen a $destino",
    async ({ origen, enlace, destino, titulo }) => {
      const user = userEvent.setup();
      window.history.replaceState(null, "", origen);

      render(<App />);

      const main = screen.getByRole("main");
      const link = within(main).getByRole("link", { name: enlace });

      expect(link).toHaveAttribute("href", destino);

      await user.click(link);

      expect(window.location.pathname).toBe(destino);
      expect(
        await within(main).findByRole("heading", { name: titulo, level: 1 })
      ).toBeVisible();
    }
  );

  it.each(pantallas)(
    "normaliza la barra final de $ruta y conserva los parámetros y el fragmento",
    async ({ ruta, titulo }) => {
      window.history.replaceState(null, "", `${ruta}/?origen=prueba#formulario`);

      render(<App />);

      expect(
        await within(screen.getByRole("main")).findByRole("heading", {
          name: titulo,
          level: 1,
        })
      ).toBeVisible();
      expect(window.location.pathname).toBe(ruta);
      expect(window.location.search).toBe("?origen=prueba");
      expect(window.location.hash).toBe("#formulario");
    }
  );
});
