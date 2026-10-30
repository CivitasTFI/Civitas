import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("App", () => {
  it("muestra la presentación de Civitas", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { name: "Civitas", level: 1 })
    ).toBeInTheDocument();
    expect(
      screen.getByText("Sistema de Gestión Integral de Consorcios")
    ).toBeInTheDocument();
  });
});
