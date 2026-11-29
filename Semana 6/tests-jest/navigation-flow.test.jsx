import { ENDPOINTS } from "./mocks/endpoints.js";
import { screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { server } from "./mocks/server.js";
import { renderApp } from "./config/render-app.jsx";

const nav = () => screen.getByRole("navigation", {
  name: "Navegación principal"
});

describe("Inicio y navegación", () => {
  test("renderiza inicio y carga destinos destacados", async () => {
    renderApp();

    expect(screen.getByRole("heading", {
      name: /La vida es corta/
    })).toBeInTheDocument();

    await screen.findByRole("link", { name: /Explorar Kioto/ });
    expect(screen.getAllByRole("article").length).toBeGreaterThan(0);
  });

  test("busca un país y navega al destino correspondiente", async () => {
    const user = userEvent.setup();
    renderApp();

    await screen.findByRole("link", { name: /Explorar Kioto/ });

    await user.type(
      screen.getByRole("searchbox", { name: "Buscar destinos" }),
      "Japon"
    );

    await user.click(screen.getByRole("button", {
      name: /Buscar aventura/
    }));

    expect(await screen.findByRole("heading", {
      level: 1, name: /Kioto/
    })).toBeInTheDocument();

    expect(window.location.pathname).toBe("/destinos/kioto");

    await screen.findAllByRole("button", { name: "Elegir vuelo" });
  });

  test("buscador movil navega sin duplicar el envio", async () => {
    const user = userEvent.setup();
    renderApp("/", { mobile: true });

    await screen.findByRole("link", { name: /Explorar Kioto/ });

    await user.type(
      screen.getByRole("searchbox", { name: "Buscar destinos" }),
      "Kioto"
    );

    await user.click(screen.getByRole("button", {
      name: /Buscar aventura/
    }));

    expect(await screen.findByRole("heading", {
      level: 1, name: /Kioto/
    })).toBeInTheDocument();

    expect(window.location.pathname).toBe("/destinos/kioto");
    await screen.findAllByRole("button", { name: "Elegir vuelo" });
  });

  test("abre el menu movil y lo cierra al navegar", async () => {
    const user = userEvent.setup();
    renderApp("/nosotros", { mobile: true });

    const menu = screen.getByRole("button", { name: /Menú/ });

    expect(menu).toHaveAttribute("aria-expanded", "false");
    await user.click(menu);
    expect(menu).toHaveAttribute("aria-expanded", "true");

    await user.click(within(nav()).getByRole("link", {
      name: "Destinos"
    }));

    expect(menu).toHaveAttribute("aria-expanded", "false");
    await screen.findByText(/destinos encontrados/);
    expect(window.location.pathname).toBe("/destinos");
  });

  test("pagina 404 permite recuperar la navegacion", async () => {
    const user = userEvent.setup();
    renderApp("/ruta-inexistente");

    expect(screen.getByRole("heading", {
      name: /Esta ruta no está en el mapa/
    })).toBeInTheDocument();

    await user.click(screen.getByRole("link", {
      name: /Volver a destinos/
    }));

    await screen.findByRole("heading", {
      level: 1, name: /Encuentra tu lugar/
    });

    await screen.findByText(/destinos encontrados/);
  });
});

describe("Catalogo y filtros", () => {
  const results = () => screen.getByRole("region", {
    name: "Catálogo de destinos"
  });

  async function loadCatalog() {
    renderApp("/destinos");
    await screen.findByText(/destinos encontrados/);
    await screen.findByRole("group", { name: "Regiones disponibles" });
  }

  test("carga nueve tarjetas desde REST", async () => {
    await loadCatalog();

    expect(within(results()).getAllByRole("article")).toHaveLength(9);
  });

  test("filtra por Europa y combina busqueda", async () => {
    const user = userEvent.setup();
    await loadCatalog();

    await user.click(screen.getByRole("button", { name: /Europa/ }));

    expect(within(results()).getAllByRole("article")).toHaveLength(2);

    await user.type(screen.getByRole("searchbox"), "Lisboa");

    expect(within(results()).getAllByRole("article")).toHaveLength(1);
    expect(within(results()).getByRole("heading", {
      name: "Lisboa"
    })).toBeInTheDocument();
  });

  test("muestra estado vacio y restablece filtros", async () => {
    const user = userEvent.setup();
    await loadCatalog();

    await user.type(screen.getByRole("searchbox"), "ZZZinexistente");

    expect(screen.getByRole("heading", {
      name: "No encontramos ese destino"
    })).toBeInTheDocument();

    await user.click(screen.getByRole("button", {
      name: "Limpiar filtros"
    }));

    expect(within(results()).getAllByRole("article")).toHaveLength(9);
    expect(screen.getByRole("searchbox")).toHaveValue("");
  });

  test("ordena por region y muestra agrupaciones", async () => {
    const user = userEvent.setup();
    await loadCatalog();

    await user.click(screen.getByRole("button", {
      name: /Ordenar destinos/
    }));

    await user.click(screen.getByRole("button", {
      name: /Región A/
    }));

    expect(within(results()).getByRole("heading", {
      level: 2, name: "Europa"
    })).toBeInTheDocument();

    expect(within(results()).getAllByRole("article")).toHaveLength(9);
  });

  test("recupera el catalogo despues de un error REST", async () => {
    const user = userEvent.setup();

    server.use(http.get(ENDPOINTS.destinations, () =>
      HttpResponse.json({}, { status: 500 })
    ));

    renderApp("/destinos");

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("No pudimos cargar esta ruta");

    server.resetHandlers();

    await user.click(within(alert).getByRole("button", {
      name: /Reintentar/
    }));

    await waitFor(() =>
      expect(within(results()).getAllByRole("article")).toHaveLength(9)
    );

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
