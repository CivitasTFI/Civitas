import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import App from "../../../src/App";

const datosValidos = {
  nombre: "Ana",
  apellido: "García",
  correo: "ana.garcia@example.com",
  contrasena: "clave-demo",
  confirmacion: "clave-demo",
};

function renderRegistro() {
  render(<App />);

  return within(screen.getByRole("main")).getByRole("form", {
    name: "Crear cuenta",
  });
}

async function completarFormulario(
  user: ReturnType<typeof userEvent.setup>,
  form: HTMLElement,
  datos = datosValidos
) {
  const campos = [
    ["Nombre", datos.nombre],
    ["Apellido", datos.apellido],
    ["Correo electrónico", datos.correo],
    ["Contraseña", datos.contrasena],
    ["Confirmar contraseña", datos.confirmacion],
  ];

  for (const [etiqueta, valor] of campos) {
    if (valor) await user.type(within(form).getByLabelText(etiqueta), valor);
  }
}

describe("Registro simulado", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/registro");
  });

  it("muestra un formulario accesible con los datos de la cuenta y contraseñas protegidas", () => {
    const form = renderRegistro();

    for (const etiqueta of ["Nombre", "Apellido", "Correo electrónico"]) {
      expect(within(form).getByRole("textbox", { name: etiqueta })).toBeVisible();
    }
    for (const etiqueta of ["Contraseña", "Confirmar contraseña"]) {
      expect(within(form).getByLabelText(etiqueta)).toHaveAttribute(
        "type",
        "password"
      );
    }
    expect(
      within(form).getByRole("button", { name: "Crear cuenta" })
    ).toBeVisible();
  });

  it("impide registrar una cuenta con todos los campos vacíos", async () => {
    const user = userEvent.setup();
    const form = renderRegistro();

    await user.click(within(form).getByRole("button", { name: "Crear cuenta" }));

    expect(form).toBeInvalid();
    expect(window.location.pathname).toBe("/registro");
    expect(screen.queryByText(/cuenta creada de forma simulada/i)).not.toBeInTheDocument();
  });

  it.each([
    "Nombre",
    "Apellido",
    "Correo electrónico",
    "Contraseña",
    "Confirmar contraseña",
  ])("impide el registro si falta %s", async (etiqueta) => {
    const user = userEvent.setup();
    const form = renderRegistro();

    await completarFormulario(user, form);

    const campo = within(form).getByLabelText(etiqueta);
    await user.clear(campo);
    await user.click(within(form).getByRole("button", { name: "Crear cuenta" }));

    expect(campo).toBeInvalid();
    expect(window.location.pathname).toBe("/registro");
    expect(screen.queryByText(/cuenta creada de forma simulada/i)).not.toBeInTheDocument();
  });

  it("impide registrar una cuenta con un correo inválido", async () => {
    const user = userEvent.setup();
    const form = renderRegistro();

    await completarFormulario(user, form, {
      ...datosValidos,
      correo: "correo-invalido",
    });
    await user.click(within(form).getByRole("button", { name: "Crear cuenta" }));

    expect(
      within(form).getByRole("textbox", { name: "Correo electrónico" })
    ).toBeInvalid();
    expect(window.location.pathname).toBe("/registro");
    expect(screen.queryByText(/cuenta creada de forma simulada/i)).not.toBeInTheDocument();
  });

  it("muestra un error si las contraseñas no coinciden", async () => {
    const user = userEvent.setup();
    const form = renderRegistro();

    await completarFormulario(user, form, {
      ...datosValidos,
      confirmacion: "otra-clave",
    });
    await user.click(within(form).getByRole("button", { name: "Crear cuenta" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /las contraseñas no coinciden/i
    );
    expect(window.location.pathname).toBe("/registro");
    expect(screen.queryByText(/cuenta creada de forma simulada/i)).not.toBeInTheDocument();
  });

  it("confirma el registro simulado con datos válidos y permite volver al login", async () => {
    const user = userEvent.setup();
    const form = renderRegistro();

    await completarFormulario(user, form);
    await user.click(within(form).getByRole("button", { name: "Crear cuenta" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      /cuenta creada de forma simulada/i
    );
    expect(window.location.pathname).toBe("/registro");

    await user.click(
      within(screen.getByRole("main")).getByRole("link", {
        name: "Volver a iniciar sesión",
      })
    );

    expect(window.location.pathname).toBe("/login");
    expect(
      await screen.findByRole("form", { name: "Iniciar sesión" })
    ).toBeVisible();
  });

  it("permite corregir la confirmación de contraseña y completar el registro", async () => {
    const user = userEvent.setup();
    const form = renderRegistro();

    await completarFormulario(user, form, {
      ...datosValidos,
      confirmacion: "otra-clave",
    });
    await user.click(within(form).getByRole("button", { name: "Crear cuenta" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /las contraseñas no coinciden/i
    );

    const confirmacion = within(form).getByLabelText("Confirmar contraseña");
    await user.clear(confirmacion);
    await user.type(confirmacion, datosValidos.contrasena);
    await user.click(within(form).getByRole("button", { name: "Crear cuenta" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      /cuenta creada de forma simulada/i
    );
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(window.location.pathname).toBe("/registro");
  });
});
