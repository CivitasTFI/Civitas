import type { SubmitEvent } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import FormLayout from "../../../../src/components/common/FormLayout";

describe("Layout reutilizable de formularios", () => {
  it("muestra el título y un formulario con un nombre accesible", () => {
    render(
      <FormLayout title="Nueva unidad">
        <p>Datos de la unidad</p>
      </FormLayout>
    );

    expect(
      screen.getByRole("heading", { name: "Nueva unidad", level: 1 })
    ).toBeVisible();
    expect(screen.getByRole("form", { name: "Nueva unidad" })).toBeVisible();
  });

  it("permite usar los distintos campos proporcionados por la pantalla", async () => {
    const user = userEvent.setup();

    render(
      <FormLayout title="Nuevo reclamo">
        <label>
          Título
          <input name="title" />
        </label>
        <label>
          Tipo
          <select name="type" defaultValue="Mantenimiento">
            <option value="Mantenimiento">Mantenimiento</option>
            <option value="Convivencia">Convivencia</option>
          </select>
        </label>
        <label>
          Descripción
          <textarea name="description" />
        </label>
      </FormLayout>
    );

    const form = screen.getByRole("form", { name: "Nuevo reclamo" });
    const title = within(form).getByRole("textbox", { name: "Título" });
    const type = within(form).getByRole("combobox", { name: "Tipo" });
    const description = within(form).getByRole("textbox", {
      name: "Descripción",
    });

    await user.type(title, "Ruidos molestos");
    await user.selectOptions(type, "Convivencia");
    await user.type(description, "Ruidos durante la noche.");

    expect(title).toHaveValue("Ruidos molestos");
    expect(type).toHaveValue("Convivencia");
    expect(description).toHaveValue("Ruidos durante la noche.");
  });

  it("ejecuta el envío con los datos ingresados y evita la recarga", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: SubmitEvent<HTMLFormElement>) => {
      expect(event.defaultPrevented).toBe(true);
      expect(new FormData(event.currentTarget).get("unit")).toBe("4° B");
    });

    render(
      <FormLayout
        title="Nueva unidad"
        onSubmit={onSubmit}
        actions={<button type="submit">Guardar</button>}
      >
        <label>
          Piso y departamento
          <input name="unit" />
        </label>
      </FormLayout>
    );

    await user.type(
      screen.getByRole("textbox", { name: "Piso y departamento" }),
      "4° B"
    );
    await user.click(screen.getByRole("button", { name: "Guardar" }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("permite cancelar sin ejecutar el envío del formulario", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const onCancel = vi.fn();

    render(
      <FormLayout
        title="Nueva unidad"
        onSubmit={onSubmit}
        actions={
          <>
            <button type="submit">Guardar</button>
            <button type="button" onClick={onCancel}>
              Cancelar
            </button>
          </>
        }
      >
        <label>
          Piso y departamento
          <input name="unit" />
        </label>
      </FormLayout>
    );

    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("respeta los campos obligatorios antes de ejecutar el envío", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <FormLayout
        title="Nueva unidad"
        onSubmit={onSubmit}
        actions={<button type="submit">Guardar</button>}
      >
        <label>
          Piso y departamento
          <input name="unit" required />
        </label>
      </FormLayout>
    );

    const input = screen.getByRole("textbox", { name: "Piso y departamento" });
    const submit = screen.getByRole("button", { name: "Guardar" });

    await user.click(submit);

    expect(input).toBeInvalid();
    expect(onSubmit).not.toHaveBeenCalled();

    await user.type(input, "4° B");
    await user.click(submit);

    expect(input).toBeValid();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("evita el envío nativo aunque no se proporcione un manejador", () => {
    render(
      <FormLayout
        title="Nueva unidad"
        actions={<button type="submit">Guardar</button>}
      >
        <label>
          Piso y departamento
          <input name="unit" />
        </label>
      </FormLayout>
    );

    const form = screen.getByRole("form", { name: "Nueva unidad" });
    const event = new Event("submit", { bubbles: true, cancelable: true });

    fireEvent(form, event);

    expect(event.defaultPrevented).toBe(true);
  });
});
