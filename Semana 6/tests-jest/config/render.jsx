import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";

/** Monta componentes aislados que requieren contexto de navegación. */
export function renderWithRouter(ui, { route = "/", ...options } = {}) {
  return render(
    <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>,
    options
  );
}
