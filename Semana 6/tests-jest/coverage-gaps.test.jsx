import { ENDPOINTS } from "./mocks/endpoints.js";
import {
  render, screen, fireEvent, within, waitFor
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";

import Photo from "../src/components/Photo.jsx";
import { VOUCHER_KEY, voucherText } from "../src/lib/booking.js";

import { renderApp } from "./config/render-app.jsx";
import { server } from "./mocks/server.js";
import fixtures from "./mocks/fixtures.json";

describe("Imagenes: recuperacion y actualizacion", () => {
  test("utiliza respaldo local cuando falla la fotografia", () => {
    render(
      <Photo
        src="/original.jpg"
        fallback="/respaldo.svg"
        alt="Paisaje de prueba"
      />
    );

    const image = screen.getByRole("img", {
      name: "Paisaje de prueba"
    });

    expect(image).toHaveAttribute("src", "/original.jpg");

    fireEvent.error(image);

    expect(image).toHaveAttribute("src", "/respaldo.svg");

    fireEvent.error(image);

    expect(image).toHaveAttribute("src", "/respaldo.svg");
  });

  test("actualiza la fotografia al cambiar el destino", () => {
    const { rerender } = render(
      <Photo
        src="/kioto.jpg"
        fallback="/kioto.svg"
        alt="Paisaje"
      />
    );

    const image = screen.getByRole("img", { name: "Paisaje" });

    fireEvent.error(image);
    expect(image).toHaveAttribute("src", "/kioto.svg");

    rerender(
      <Photo
        src="/lisboa.jpg"
        fallback="/lisboa.svg"
        alt="Paisaje"
        loading="eager"
        className="travel-photo"
      />
    );

    expect(image).toHaveAttribute("src", "/lisboa.jpg");
    expect(image).toHaveAttribute("loading", "eager");
    expect(image).toHaveClass("travel-photo");

    fireEvent.error(image);

    expect(image).toHaveAttribute("src", "/lisboa.svg");
  });
});

describe("Voucher: descarga y liberacion de recursos", () => {
  async function checkDownload(assertions) {
    const voucher = fixtures.voucher;
    const user = userEvent.setup();

    const originalCreate = Object.getOwnPropertyDescriptor(
      URL, "createObjectURL"
    );

    const originalRevoke = Object.getOwnPropertyDescriptor(
      URL, "revokeObjectURL"
    );

    const create = jest.fn(() => "blob:soarlodge-voucher");
    const revoke = jest.fn();
    let downloaded = null;

    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      writable: true,
      value: create
    });

    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      writable: true,
      value: revoke
    });

    const click = jest.spyOn(
      HTMLAnchorElement.prototype, "click"
    ).mockImplementation(function () {
      downloaded = {
        filename: this.download,
        href: this.getAttribute("href")
      };
    });

    try {
      localStorage.setItem(
        VOUCHER_KEY, JSON.stringify(voucher)
      );

      renderApp("/comprobante/" + voucher.bookingId);

      await user.click(screen.getByRole("button", {
        name: /Descargar voucher TXT/
      }));

      await assertions({
        voucher, create, revoke, click, downloaded
      });

    } finally {
      click.mockRestore();

      if (originalCreate) {
        Object.defineProperty(
          URL, "createObjectURL", originalCreate
        );
      } else {
        delete URL.createObjectURL;
      }

      if (originalRevoke) {
        Object.defineProperty(
          URL, "revokeObjectURL", originalRevoke
        );
      } else {
        delete URL.revokeObjectURL;
      }
    }
  }

  test("descarga el comprobante TXT correcto y sin datos privados", async () => {
    await checkDownload(async ({
      voucher, create, click, downloaded
    }) => {
      expect(create).toHaveBeenCalledTimes(1);
      expect(click).toHaveBeenCalledTimes(1);

      expect(downloaded).toEqual({
        filename: voucher.bookingId + ".txt",
        href: "blob:soarlodge-voucher"
      });

      const blob = create.mock.calls[0][0];

      expect(blob.type).toBe("text/plain;charset=utf-8");

      const content = await blob.text();

      expect(content).toBe(voucherText(voucher));
      expect(content).toContain(voucher.bookingId);
      expect(content).toContain("SIN VALIDEZ COMERCIAL");

      expect(content).not.toContain(
        fixtures.bookingPayload.customer.email
      );
    });
  });

  test("elimina el enlace temporal y libera la URL creada", async () => {
    await checkDownload(async ({ create, revoke, click }) => {
      expect(create).toHaveBeenCalledTimes(1);
      expect(click).toHaveBeenCalledTimes(1);

      expect(revoke).toHaveBeenCalledTimes(1);
      expect(revoke).toHaveBeenCalledWith(
        "blob:soarlodge-voucher"
      );

      expect(document.querySelector("a[download]"))
        .not.toBeInTheDocument();

      expect(revoke.mock.invocationCallOrder[0])
        .toBeGreaterThan(click.mock.invocationCallOrder[0]);
    });
  });
});

describe("Navegacion accesible y recuperacion", () => {
  test("permite saltar directamente al contenido principal", async () => {
    const user = userEvent.setup();

    renderApp("/nosotros");

    await user.click(screen.getByRole("button", {
      name: "Saltar al contenido"
    }));

    expect(screen.getByRole("main")).toHaveFocus();
  });

  test("navega al catalogo y desplaza hacia los resultados", async () => {
    const user = userEvent.setup();

    renderApp("/nosotros");

    await user.click(screen.getByRole("link", {
      name: /Arma tu aventura/
    }));

    expect(window.location.pathname).toBe("/destinos");
    expect(window.location.hash).toBe("#resultados");

    await screen.findByText(/destinos encontrados/);

    await waitFor(() =>
      expect(Element.prototype.scrollIntoView)
        .toHaveBeenCalledWith({ behavior: "smooth" })
    );

    // Espera también el desplazamiento posterior a la carga REST.
    await waitFor(() =>
      expect(Element.prototype.scrollIntoView)
        .toHaveBeenCalledWith({ behavior: "auto", block: "start" })
    );
  });

  test("Inicio permite reintentar una carga REST fallida", async () => {
    const user = userEvent.setup();

    server.use(http.get(
      ENDPOINTS.destinations,
      () => HttpResponse.json({}, { status: 500 })
    ));

    renderApp("/");

    const alert = await screen.findByRole("alert");

    expect(alert).toHaveTextContent(
      "No pudimos cargar esta ruta"
    );

    server.resetHandlers();

    await user.click(within(alert).getByRole("button", {
      name: /Reintentar/
    }));

    expect(await screen.findByRole("link", {
      name: /Explorar Kioto/
    })).toBeInTheDocument();

    expect(screen.queryByRole("alert"))
      .not.toBeInTheDocument();
  });
});
