import { useState } from "react";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SortControl from "../src/components/SortControl.jsx";
import { renderWithRouter } from "./config/render.jsx";

function ControlledSort() {
  const [value, setValue] = useState("name");
  return <SortControl value={value} onChange={setValue} />;
}

describe("SortControl: interacciones reales", () => {
  test("muestra el ordenamiento inicial", () => {
    renderWithRouter(<ControlledSort />);
    const trigger = screen.getByRole("button", { name: /Ordenar destinos/ });
    expect(trigger).toHaveTextContent("Destino A–Z");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  test("abre el menu con las tres opciones", async () => {
    const user = userEvent.setup();
    renderWithRouter(<ControlledSort />);
    await user.click(screen.getByRole("button", { name: /Ordenar destinos/ }));
    expect(screen.getByRole("group", { name: /Opciones de ordenación/ })).toBeVisible();
    expect(screen.getByRole("button", { name: "Destino A–Z" })).toBeVisible();
    expect(screen.getByRole("button", { name: "País A–Z" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Región A–Z" })).toBeVisible();
  });

  test("seleccionar pais actualiza el estado y cierra el menu", async () => {
    const user = userEvent.setup();
    renderWithRouter(<ControlledSort />);
    await user.click(screen.getByRole("button", { name: /Ordenar destinos/ }));
    await user.click(screen.getByRole("button", { name: "País A–Z" }));
    const trigger = screen.getByRole("button", { name: /Ordenar destinos/ });
    expect(trigger).toHaveTextContent("País A–Z");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();
  });

  test("permite seleccionar el orden por region", async () => {
    const user = userEvent.setup();
    renderWithRouter(<ControlledSort />);
    await user.click(screen.getByRole("button", { name: /Ordenar destinos/ }));
    await user.click(screen.getByRole("button", { name: "Región A–Z" }));
    expect(screen.getByRole("button", { name: /Ordenar destinos/ })).toHaveTextContent("Región A–Z");
  });

  test("Escape cierra el menu y devuelve el foco", async () => {
    const user = userEvent.setup();
    renderWithRouter(<ControlledSort />);
    const trigger = screen.getByRole("button", { name: /Ordenar destinos/ });
    await user.click(trigger);
    await user.keyboard("{Escape}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();
  });

  test("cierra el menu al pulsar fuera", async () => {
    const user = userEvent.setup();
    renderWithRouter(<><ControlledSort /><button>Fuera del menu</button></>);
    const trigger = screen.getByRole("button", { name: /Ordenar destinos/ });
    await user.click(trigger);
    await user.click(screen.getByRole("button", { name: "Fuera del menu" }));
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  test("permite navegar entre opciones mediante teclado", async () => {
    const user = userEvent.setup();
    renderWithRouter(<ControlledSort />);
    await user.click(screen.getByRole("button", { name: /Ordenar destinos/ }));
    await user.keyboard("{Home}");
    expect(screen.getByRole("button", { name: "Destino A–Z" })).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("button", { name: "País A–Z" })).toHaveFocus();
    await user.keyboard("{End}");
    expect(screen.getByRole("button", { name: "Región A–Z" })).toHaveFocus();
  });
});
