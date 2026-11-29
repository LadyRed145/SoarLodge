import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderApp } from "./config/render-app.jsx";
import { FAVORITES_KEY } from "../src/lib/favorites.js";

describe("Favoritos: interaccion y persistencia", () => {
  test("guarda un destino y aparece en Favoritos", async () => {
    const user = userEvent.setup();
    renderApp("/destinos");

    const button = await screen.findByRole("button", {
      name: "Guardar Kioto en favoritos"
    });

    await user.click(button);

    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(JSON.parse(localStorage.getItem(FAVORITES_KEY)))
      .toContain("kioto");

    const nav = screen.getByRole("navigation", {
      name: "Navegación principal"
    });

    await user.click(within(nav).getByRole("link", {
      name: /Favoritos/
    }));

    expect(await screen.findByRole("heading", {
      level: 3, name: "Kioto"
    })).toBeInTheDocument();

    expect(screen.getByRole("button", {
      name: "Quitar Kioto de favoritos"
    })).toHaveAttribute("aria-pressed", "true");
  });

  test("elimina favoritos y muestra estado vacio", async () => {
    const user = userEvent.setup();

    localStorage.setItem(FAVORITES_KEY, JSON.stringify(["kioto"]));
    renderApp("/favoritos");

    await user.click(await screen.findByRole("button", {
      name: "Quitar Kioto de favoritos"
    }));

    expect(screen.getByRole("heading", {
      name: "Todavía no tienes favoritos"
    })).toBeInTheDocument();

    expect(JSON.parse(localStorage.getItem(FAVORITES_KEY))).toEqual([]);
  });

  test("recupera favoritos guardados al volver a montar", async () => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(["kioto", "lisboa"]));

    renderApp("/favoritos");

    await screen.findByRole("heading", {
      level: 3, name: "Kioto"
    });

    expect(screen.getByRole("heading", {
      level: 3, name: "Lisboa"
    })).toBeInTheDocument();
  });

  test("tolera almacenamiento corrupto", async () => {
    localStorage.setItem(FAVORITES_KEY, "{");

    renderApp("/favoritos");

    expect(await screen.findByRole("heading", {
      name: "Todavía no tienes favoritos"
    })).toBeInTheDocument();
  });
});
