import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import App from "../../../src/App";

describe("Login simulado", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/login");
  });

  it("muestra un formulario accesible con correo y contraseña protegida", () => {
    render(<App />);

    const form = screen.getByRole("form", { name: "Iniciar sesión" });

    expect(
      within(form).getByRole("textbox", { name: "Correo electrónico" })
    ).toBeVisible();
    expect(within(form).getByLabelText("Contraseña")).toHaveAttribute(
      "type",
      "password"
    );
    expect(
      within(form).getByRole("button", { name: "Ingresar" })
    ).toBeVisible();
  });

  it.each([
    { caso: "ambos campos vacíos", correo: "", contrasena: "" },
    { caso: "correo vacío", correo: "", contrasena: "clave-demo" },
    {
      caso: "contraseña vacía",
      correo: "vecina@example.com",
      contrasena: "",
    },
    {
      caso: "correo inválido",
      correo: "correo-invalido",
      contrasena: "clave-demo",
    },
  ])("impide el ingreso con $caso", async ({ correo, contrasena }) => {
    const user = userEvent.setup();

    render(<App />);

    const form = screen.getByRole("form", { name: "Iniciar sesión" });
    const emailInput = within(form).getByRole("textbox", {
      name: "Correo electrónico",
    });
    const passwordInput = within(form).getByLabelText("Contraseña");

    if (correo) await user.type(emailInput, correo);
    if (contrasena) await user.type(passwordInput, contrasena);

    await user.click(within(form).getByRole("button", { name: "Ingresar" }));

    expect(form).toBeInvalid();
    expect(form).toBeVisible();
    expect(window.location.pathname).toBe("/login");
  });

  it.each([
    { correo: "vecina@example.com", contrasena: "clave-demo" },
    { correo: "otra.persona@example.org", contrasena: "otra-clave" },
  ])(
    "simula el ingreso con $correo y redirige al Home",
    async ({ correo, contrasena }) => {
      const user = userEvent.setup();

      render(<App />);

      const form = screen.getByRole("form", { name: "Iniciar sesión" });
      const emailInput = within(form).getByRole("textbox", {
        name: "Correo electrónico",
      });
      const passwordInput = within(form).getByLabelText("Contraseña");

      await user.type(emailInput, correo);
      await user.type(passwordInput, contrasena);

      expect(emailInput).toHaveValue(correo);
      expect(passwordInput).toHaveValue(contrasena);

      await user.click(within(form).getByRole("button", { name: "Ingresar" }));

      await waitFor(() => {
        expect(window.location.pathname).toBe("/");
      });
      expect(form).not.toBeInTheDocument();
    }
  );

  it("permite ingresar presionando Enter desde el campo de contraseña", async () => {
    const user = userEvent.setup();

    render(<App />);

    const form = screen.getByRole("form", { name: "Iniciar sesión" });

    await user.type(
      within(form).getByRole("textbox", { name: "Correo electrónico" }),
      "vecina@example.com"
    );
    await user.type(within(form).getByLabelText("Contraseña"), "clave-demo");
    await user.keyboard("{Enter}");

    await waitFor(() => {
      expect(window.location.pathname).toBe("/");
    });
    expect(form).not.toBeInTheDocument();
  });
});
