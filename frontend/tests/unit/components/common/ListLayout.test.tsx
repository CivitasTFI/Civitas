import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ListLayout, { type ListColumn } from "../../../../src/components/common/ListLayout";

interface ExampleUnit {
  id: number;
  unit: string;
  building: string;
}

const items: ExampleUnit[] = [
  { id: 1, unit: "4° B", building: "Edificio Centro" },
  { id: 2, unit: "2° A", building: "Edificio Parque" },
];

const columns: ListColumn<ExampleUnit>[] = [
  { key: "unit", header: "Unidad", render: (item) => item.unit },
  { key: "building", header: "Consorcio", render: (item) => item.building },
];

const defaultProps = {
  title: "Unidades funcionales",
  columns,
  items,
  getRowKey: (item: ExampleUnit) => item.id,
};

describe("Layout reutilizable de listados", () => {
  it("muestra el título y una tabla con un nombre accesible", () => {
    render(<ListLayout {...defaultProps} />);

    expect(
      screen.getByRole("heading", { name: "Unidades funcionales", level: 1 })
    ).toBeVisible();
    expect(
      screen.getByRole("table", { name: "Unidades funcionales" })
    ).toBeVisible();
  });

  it("muestra los encabezados en el orden de las columnas recibidas", () => {
    render(<ListLayout {...defaultProps} />);

    const table = screen.getByRole("table", { name: "Unidades funcionales" });
    const headers = within(table).getAllByRole("columnheader");

    expect(headers.map((header) => header.textContent)).toEqual([
      "Unidad",
      "Consorcio",
    ]);
  });

  it("muestra cada registro en su fila y en las columnas correspondientes", () => {
    render(<ListLayout {...defaultProps} />);

    const table = screen.getByRole("table", { name: "Unidades funcionales" });
    const rows = within(table).getAllByRole("row");

    expect(rows).toHaveLength(3);
    expect(
      within(rows[1]).getAllByRole("cell").map((cell) => cell.textContent)
    ).toEqual(["4° B", "Edificio Centro"]);
    expect(
      within(rows[2]).getAllByRole("cell").map((cell) => cell.textContent)
    ).toEqual(["2° A", "Edificio Parque"]);
  });

  it("permite usar las acciones proporcionadas por la pantalla", async () => {
    const user = userEvent.setup();
    const onCreate = vi.fn();

    render(
      <ListLayout
        {...defaultProps}
        actions={<button onClick={onCreate}>Agregar unidad</button>}
      />
    );

    await user.click(screen.getByRole("button", { name: "Agregar unidad" }));

    expect(onCreate).toHaveBeenCalledTimes(1);
  });

  it("muestra un mensaje predeterminado cuando no hay registros", () => {
    render(<ListLayout {...defaultProps} items={[]} />);

    expect(screen.getByText("No hay registros para mostrar.")).toBeVisible();
    expect(screen.getByRole("columnheader", { name: "Unidad" })).toBeVisible();
    expect(screen.getByRole("columnheader", { name: "Consorcio" })).toBeVisible();
    expect(screen.queryByText("4° B")).not.toBeInTheDocument();
  });

  it("permite personalizar el mensaje cuando no hay registros", () => {
    render(
      <ListLayout
        {...defaultProps}
        items={[]}
        emptyMessage="No se encontraron unidades."
      />
    );

    expect(screen.getByText("No se encontraron unidades.")).toBeVisible();
    expect(
      screen.queryByText("No hay registros para mostrar.")
    ).not.toBeInTheDocument();
  });

  it("se reutiliza con registros y columnas de otra estructura", () => {
    const residents = [
      { code: "R-1", name: "Alex Martínez", email: "alex@example.com" },
    ];
    const residentColumns: ListColumn<(typeof residents)[number]>[] = [
      { key: "name", header: "Nombre", render: (item) => item.name },
      { key: "email", header: "Correo", render: (item) => item.email },
    ];

    render(
      <ListLayout
        title="Residentes"
        columns={residentColumns}
        items={residents}
        getRowKey={(item) => item.code}
      />
    );

    const table = screen.getByRole("table", { name: "Residentes" });

    expect(within(table).getByRole("columnheader", { name: "Nombre" })).toBeVisible();
    expect(within(table).getByRole("columnheader", { name: "Correo" })).toBeVisible();
    expect(within(table).getByRole("cell", { name: "Alex Martínez" })).toBeVisible();
    expect(within(table).getByRole("cell", { name: "alex@example.com" })).toBeVisible();
  });

  it("permite renderizar contenido interactivo en las celdas", async () => {
    const user = userEvent.setup();
    const onView = vi.fn();
    const interactiveColumns: ListColumn<ExampleUnit>[] = [
      ...columns,
      {
        key: "actions",
        header: "Acciones",
        render: (item) => (
          <button onClick={() => onView(item.id)}>Ver {item.unit}</button>
        ),
      },
    ];

    render(<ListLayout {...defaultProps} columns={interactiveColumns} />);

    const table = screen.getByRole("table", { name: "Unidades funcionales" });

    await user.click(within(table).getByRole("button", { name: "Ver 4° B" }));

    expect(onView).toHaveBeenCalledExactlyOnceWith(1);
  });
});
