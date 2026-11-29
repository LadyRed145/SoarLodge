<div align="center">

<img src="./Semana%206/public/favicon.svg" alt="Emblema oficial de Soarlodge" width="104" height="104" />

# ☀️ SoarLodge.

### ✈️ Viajes con chispa. Aventuras a tu manera.

**«El mundo te espera. Planea una escapada con chispa».**

Una agencia de viajes ficticia para descubrir destinos, imaginar escapadas y construir tu próximo itinerario en una experiencia cálida, dinámica y adaptable.

![React](https://img.shields.io/badge/React-19-20817F?style=flat-square&logo=react&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-7-FF745A?style=flat-square&logo=reactrouter&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2024-F4B667?style=flat-square&logo=javascript&logoColor=282D36)
![API](https://img.shields.io/badge/API-REST_%2B_GraphQL-247C80?style=flat-square)
![Pruebas](https://img.shields.io/badge/Pruebas-388%2F388-358D73?style=flat-square)
![Jest](https://img.shields.io/badge/Jest-30-358D73?style=flat-square&logo=jest&logoColor=white)
![RTL](https://img.shields.io/badge/React_Testing_Library-16-FF745A?style=flat-square)
![MSW](https://img.shields.io/badge/MSW-2-F4B667?style=flat-square)
![Cobertura](https://img.shields.io/badge/Cobertura-97.20%25_sentencias-358D73?style=flat-square)
![Estado](https://img.shields.io/badge/Semana_6-Verificada-FF8F68?style=flat-square)

</div>

---

## 🌞 Sobre Soarlodge

**Soarlodge** es una agencia de viajes **ficticia** desarrollada para **Desarrollo Frontend II (PFY2202) · Semana 6**. Está construida con **HTML, CSS, JavaScript, React 19 y React Router 7**; utiliza una **API REST mock** para destinos y regiones, y una **API GraphQL mock** para consultar vuelos y alojamientos.

En Semana 6 se incorporan **Jest, React Testing Library (RTL) y Mock Service Worker (MSW)**, con pruebas unitarias, de integración, de interacción y de ciclo de vida. Se conserva la experiencia de Semana 5 y se mejora la modularización, la documentación y la reutilización de lógica compartida.

El recorrido conecta exploración, filtros, destinos favoritos y planificación de un viaje con una confirmación de **demostración**. Sus fondos, ilustraciones y detalles animados construyen una identidad propia: tonos de sol y mar, postales, nubes, un avión viajero y una noria pastel.

> **Aviso académico:** destinos, vuelos, alojamientos, tarifas, descuentos y comprobantes se usan únicamente para demostrar la aplicación. **No se realizan pagos, emisiones de pasajes, reservas hoteleras ni transacciones reales.** El voucher no es un documento comercial o tributario.

### ✨ Funcionalidades

| Experiencia | Implementación |
| :--- | :--- |
| 🌎 **Destinos** | Catálogo REST con **9 destinos** distribuidos en **5 regiones** |
| 🔎 **Exploración** | Búsqueda por destino, país o actividad; filtros por región y ordenamiento alfabético |
| 📍 **Fichas** | Información, imágenes referenciales y acceso a opciones del destino |
| ♡ **Favoritos** | Guardado y eliminación de destinos, con persistencia en el navegador |
| ✈️ **Vuelos y hoteles** | Ofertas ficticias consultadas mediante **GraphQL**, con fechas y disponibilidad simulada |
| 🧳 **Mi viaje** | Selección persistente de destino, vuelo, alojamiento, viajeros y habitaciones |
| 🎁 **Promociones** | **8 %** por pack vuelo + hotel y **3 %** adicional para destino favorito, cuando corresponde |
| 🧾 **Checkout y voucher** | Confirmación REST con folio `SOAR-XXXXXXXX`; impresión/PDF y descarga TXT |
| ☁️ **Identidad visual** | Diseño responsive, nubes y avión animados, noria SVG y fondos temáticos por página |
| 🛡️ **Resiliencia** | Estados de carga, errores claros, reintentos, caché temporal y solicitudes deduplicadas |

## 🗂️ Estructura y versionado

La entrega se organiza dentro de **`Semana 6/`**, separando interfaz, servicios mock, pruebas y configuración. El **único README** está en la raíz del repositorio; la aplicación, las APIs y sus pruebas están dentro de `Semana 6/`. El `.gitignore` también está en la raíz. Las evidencias de Semana 5 se conservan en su entrega anterior; este README documenta exclusivamente Semana 6.

```text
Soarlodge/
├── README.md                      # Presentación general del proyecto
├── .gitignore                     # Exclusiones del repositorio
├── .github/workflows/pages.yml      # Validación y publicación
├── render.yaml                     # Despliegue del servidor mock
└── Semana 6/
    ├── public/                    # Favicon e ilustraciones SVG de respaldo
    │   ├── favicon.svg
    │   ├── destinations/
    │   └── hotels/
    ├── scripts/                   # Arranque conjunto y pruebas de integración
    ├── server/                    # API REST, GraphQL y confirmación ficticia
    │   ├── handler.mjs
    │   ├── graphql-engine.mjs
    │   ├── schema.graphql
    │   └── bookings.mjs
    ├── src/
    │   ├── components/            # Tarjetas, decoración, formularios y navegación
    │   ├── context/               # Favoritos y planificador persistentes
    │   ├── hooks/                 # Consultas y estado de recursos
    │   ├── lib/                   # Clientes API, validaciones y precios
    │   ├── pages/                 # Vistas y página 404
    │   ├── styles/                # Base, accesibilidad y estilos por dispositivo
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── styles.css
    ├── evidencias/                 # Nueve capturas técnicas y funcionales
    ├── tests/                      # Regresión Node y contratos de fixtures
    ├── tests-jest/                 # Pruebas Jest, RTL y MSW
    │   ├── config/                 # Entorno, setup y helpers de renderizado
    │   └── mocks/                  # Endpoints, handlers y fixtures
    ├── jest.config.cjs             # Configuración y umbrales de cobertura
    ├── babel-jest.config.cjs       # Transformación JSX/ESM y entorno Vite
    ├── index.html
    ├── package.json
    ├── package-lock.json
    └── vite.config.js
```

| Entrega | Estado | Código |
| :--- | :--- | :--- |
| **Semana 6 · Pruebas unitarias, RTL, MSW y cobertura** | ✅ Completada y verificada localmente | [📂 Abrir Semana 6](./Semana%206/) |

## 🚀 Instalación y ejecución

**Requisitos:** Node.js **20.19+** según el manifiesto (se recomienda Node 22 compatible con CI; validado localmente con Node 26.13.1 y npm 12.2.3), npm y los puertos locales **5173** (Vite) y **4174** (servidor REST + GraphQL) disponibles.

Desde la **raíz de Soarlodge**, en terminal **Fish**:

```fish
cd 'Semana 6'
npm ci
npm run check
npm run dev
```

Abre **http://127.0.0.1:5173/**. `npm run dev` inicia el frontend y las dos APIs mock en un mismo entorno de desarrollo. Para detenerlos, utiliza `Ctrl+C`.

No abras `index.html` directamente: el proyecto necesita Vite y el servidor de datos.

También puedes ejecutar `npm run mock` y `npm run dev:frontend` en terminales distintas. El proxy de Vite dirige `/api` y `/graphql` al puerto **4174**.

## 🔗 APIs REST y GraphQL mock

**REST** proporciona los datos de exploración y confirma únicamente pedidos de demostración:

| Método y endpoint | Función |
| :--- | :--- |
| `GET /api/health` | Comprobar el estado del servidor mock |
| `GET /api/regions` | Consultar las 5 regiones |
| `GET /api/destinations` | Obtener los 9 destinos del catálogo |
| `GET /api/destinations?region=america` | Filtrar destinos por región |
| `GET /api/destinations?q=chile` | Buscar destinos por nombre, país, lugar o actividad |
| `GET /api/destinations/kioto` | Consultar la ficha de un destino |
| `POST /api/bookings` | Validar el viaje y generar una confirmación ficticia |

**GraphQL** utiliza `POST /graphql`, con contenido JSON y un esquema definido en `server/schema.graphql`. Sus consultas principales son `flights(destinationId: ID!)` y `hotels(destinationId: ID!)`.

Ejemplo de consulta GraphQL:

```graphql
query Viaje($destino: ID!) {
  flights(destinationId: $destino) {
    id
    airline
    departureDate
    price
    available
  }
  hotels(destinationId: $destino) {
    id
    name
    nightlyPrice
    roomsLeft
  }
}
```

En el cuerpo JSON, utiliza `"variables": {"destino": "kioto"}` junto a `"query"`. Este es un **intérprete GraphQL académico de alcance limitado**, no un servicio externo ni una implementación completa de la especificación.

Las respuestas se entregan en JSON. Los servicios validan métodos, formato y contenido; devuelven estados HTTP controlados ante solicitudes erróneas. El servidor **recalcula el precio con sus propios datos** y no acepta un total arbitrario enviado por el navegador.

## 🧭 Navegación con React Router

| Ruta | Vista |
| :--- | :--- |
| `/` | Inicio, presentación y búsqueda de aventuras |
| `/destinos` | Catálogo con regiones, búsqueda y ordenamiento |
| `/destinos/:id` | Ficha del destino, vuelos y alojamientos |
| `/favoritos` | Destinos guardados |
| `/mi-viaje` | Resumen y edición del itinerario |
| `/checkout` | Confirmación de prueba y revisión del total |
| `/comprobante/:id` | Voucher generado para la simulación |
| `/nosotros` | Presentación de Soarlodge |
| Ruta desconocida | Página 404 personalizada |

La búsqueda desde Inicio reconoce destinos, países y regiones; cuando corresponde, lleva al resultado o a la ficha pertinente. El catálogo también puede dirigir hacia vuelos u hoteles de una ficha concreta.

## 🧳 Planificador, promociones y comprobante

El recorrido completo se puede demostrar sin pagos ni cuentas de usuario:

1. **Explorar.** Buscar un destino, consultar su ficha y, si se desea, guardarlo como favorito.
2. **Elegir.** Consultar vuelos y hoteles de demostración mediante GraphQL, seleccionar fechas compatibles y ajustar de **1 a 6 viajeros** y **1 a 4 habitaciones**.
3. **Revisar.** En **Mi viaje**, comprobar los detalles seleccionados, cambiar opciones o limpiar la selección.
4. **Aplicar promociones.** Cuando el viaje incluye **vuelo + hotel**, el cálculo contempla **8 %** de descuento sobre el subtotal y **3 % adicional** si el destino está en favoritos. Los descuentos no se aplican a una compra de solo vuelo o solo alojamiento.
5. **Confirmar una simulación.** Introducir un nombre y correo válidos, escoger tarjeta o transferencia **simuladas** y aceptar expresamente la naturaleza académica de la operación. `POST /api/bookings` valida fechas, cupos y tarifas.
6. **Consultar el voucher.** El servidor devuelve un folio `SOAR-XXXXXXXX`; el documento puede **imprimirse**, **guardarse como PDF** desde el navegador o **descargarse en TXT**.

**Persistencia y privacidad:** `localStorage` conserva los identificadores de favoritos, el plan de viaje y el **último voucher**. Los datos del nombre y correo introducidos en el formulario **no forman parte del voucher guardado**; el servidor mock no almacena clientes ni efectúa cobros o reservas. Si se borran los datos del navegador, también se pierden esas selecciones locales.

## 🛡️ Errores, carga y eficiencia

- Indicadores de carga, mensajes de estado y vistas vacías donde corresponde.
- Errores comprensibles ante fallos REST/GraphQL, respuestas inválidas, errores HTTP y falta de conexión.
- Acciones de **Reintentar** para recuperar datos sin recargar toda la aplicación.
- Caché temporal de **60 segundos** y **deduplicación de solicitudes simultáneas** para REST y GraphQL.
- Búsqueda, filtros y ordenamiento aplicados sobre el catálogo cargado, evitando peticiones repetidas innecesarias.
- Tiempo máximo de espera de solicitudes de **8 segundos**; las respuestas fallidas no quedan guardadas en la caché.

**Escenarios para probar con la aplicación iniciada:**

| URL local o acción | Resultado esperado |
| :--- | :--- |
| `/destinos?demoError=500` | Error REST 500 simulado |
| `/destinos?demoError=404` | Error REST 404 simulado |
| `/destinos/no-existe` | Destino no encontrado |
| Buscar un texto sin coincidencias | Estado sin resultados |

## 📱 Presentación responsive

Soarlodge mantiene una **única aplicación React** y organiza sus estilos por rango de pantalla, sin duplicar las páginas:

| Presentación | Archivo principal |
| :--- | :--- |
| Móvil, hasta **760 px** | `src/styles/responsive/mobile.css` |
| Tablet, de **761 a 1024 px** | `src/styles/responsive/tablet.css` |
| Escritorio, desde **1025 px** | `src/styles/base.css`, con ajustes de `desktop.css` |
| Ajustes compartidos | `src/styles/responsive/compact.css` |
| Accesibilidad e impresión | `src/styles/accessibility.css` |

La experiencia visual incluye una **noria SVG** en Destinos, nubes y avión animados en Mi viaje, recursos decorativos por lugar, y pasillos móviles estilizados en Checkout. Las capas visuales no interceptan clics, contemplan `prefers-reduced-motion` y se ocultan o simplifican al imprimir.

Se conservan los ajustes de simetría de **Mi viaje** en PC y tablet y el espacio lateral para las nubes y el avión. En Semana 6 se eliminaron tres reglas CSS redundantes y se ampliaron las pruebas de trayectorias, movimiento reducido y liberación de recursos. Las capturas responsivas de Semana 5 pertenecen a su entrega original; las nuevas evidencias documentan la selección y el voucher en ambos navegadores.

## 🧪 Pruebas y compilación

Semana 6 incorpora una infraestructura de pruebas independiente del código productivo:

| Herramienta | Responsabilidad |
| :--- | :--- |
| **Node Test Runner** | Regresión original, contratos HTTP, reglas de negocio, estilos y consistencia de fixtures |
| **Jest 30** | Pruebas unitarias, casos límite, mocks y cobertura |
| **React Testing Library 16** | Interacciones, navegación, formularios, estados y flujos de usuario |
| **MSW 2** | Interceptación de solicitudes REST y GraphQL, reservas DEMO y errores controlados |
| **jsdom + Babel** | Entorno DOM, transformación JSX/ESM y adaptación de variables de Vite |
| **Istanbul** | Informes de cobertura en terminal, HTML, LCOV y JSON |

Los helpers de renderizado reutilizan los proveedores y el entorno de navegación. MSW rechaza solicitudes no contempladas, restablece handlers entre pruebas y utiliza fixtures deterministas; se limpian las cachés y el almacenamiento entre casos. Los fixtures de catálogo y voucher se contrastan con los contratos del servidor mediante pruebas independientes. El handler de reserva MSW representa un escenario DEMO acotado; la suite HTTP original comprueba escenarios adicionales.

```fish
# Dentro de Semana 6
npm run test
npm run test:jest -- --detectOpenHandles
npm run test:coverage

# Validación integral: Node + Jest con cobertura + API + proxy + compilación
npm run check

# Auditorías de dependencias
npm audit --omit=dev
npm audit
```

Para consultar el informe generado:

```fish
xdg-open "$PWD/coverage/index.html"
```

**Resultados registrados el 29 de noviembre de 2026:**

| Comprobación | Resultado |
| :--- | :--- |
| Regresión Node | ✅ **192/192 aprobadas** |
| Jest, RTL y MSW | ✅ **196/196 aprobadas · 26/26 suites** |
| Total de pruebas | ✅ **388/388 aprobadas**, sin fallos |
| Recursos abiertos | ✅ Ninguno detectado en la ejecución con `--detectOpenHandles` |
| Consistencia de fixtures | ✅ 9 destinos, 5 regiones, 54 vuelos, 54 hoteles y contrato del voucher |
| Smoke API REST | ✅ Salud, catálogo y respuestas HTTP |
| Smoke GraphQL | ✅ Vuelos y hoteles por destino |
| Smoke de checkout | ✅ Voucher ficticio, sin cobro |
| Integración Vite/proxy | ✅ Frontend, REST, GraphQL y errores controlados |
| Compilación de producción | ✅ **Vite 7.3.7 · 91 módulos transformados** |
| Estabilidad de cobertura | ✅ Dos informes JSON idénticos entre ejecuciones |
| Integridad del build | ✅ Salida idéntica byte por byte antes y después de ampliar las pruebas |
| Auditorías npm | ✅ 0 vulnerabilidades detectadas, en producción y auditoría completa |
| Evidencias funcionales | ✅ Selección y voucher DEMO en Brave y Firefox |

### 💚 Cobertura de código

| Métrica | Elementos cubiertos | Resultado | Umbral automático |
| :--- | ---: | ---: | ---: |
| Sentencias | 1045/1075 | **97,20 %** | 80 % |
| Ramas | 975/1067 | **91,37 %** | 70 % |
| Funciones | 289/295 | **97,96 %** | 80 % |
| Líneas | 852/863 | **98,72 %** | 80 % |

La cobertura comprende todos los archivos JavaScript y JSX de `src/`, sin excluir los componentes de animación. Los tres indicadores solicitados por la actividad superan ampliamente el 50 %; las ramas se incluyen como indicador adicional. Los umbrales automáticos son distintos del objetivo de calidad alcanzado (90 % global en las cuatro métricas).

| Área | Sentencias | Ramas | Funciones | Líneas |
| :--- | ---: | ---: | ---: | ---: |
| `src` (raíz) | 100 % | 100 % | 100 % | 100 % |
| `src/components` | 97,53 % | 90,78 % | 96,62 % | 99,07 % |
| `src/context` | 100 % | 100 % | 100 % | 100 % |
| `src/hooks` | 98,85 % | 88 % | 100 % | 100 % |
| `src/lib` | 98,36 % | 95,19 % | 100 % | 99,37 % |
| `src/pages` | 92,07 % | 83,09 % | 94 % | 95,45 % |

Todos los indicadores del resumen por carpetas están en verde; esto no implica cobertura del 100 % en cada archivo ni ausencia absoluta de defectos. Las pruebas de animación emplean Canvas y fotogramas simulados, por lo que complementan, no sustituyen, la revisión visual real.

### 🧹 Calidad y mantenibilidad

- Lógica HTTP, temporizadores y validación JSON compartidos en `http.js`; caché REST y GraphQL con almacenamiento independiente.
- Ciclo de vida de consultas centralizado en `useResourceState.js` y consultas de itinerario en `useTripResources.js`.
- Persistencia segura mediante `storage.js`, restricciones compartidas y formulario de Checkout modularizado.
- Documentación interna, limpieza selectiva de formato e imports, eliminación de tres reglas CSS redundantes y revisión de helpers y fixtures.
- Pruebas de arranque, router de despliegue, contextos, componentes, animaciones, errores y casos límite.

`dist/`, `coverage/` y `node_modules/` son salidas o dependencias generadas y están excluidas del control de versiones mediante `.gitignore`. La instalación limpia de la versión productiva previa a la ampliación final de pruebas fue validada; la ampliación posterior conservó las dependencias y el build íntegro. Las auditorías npm reflejan el resultado de la fecha indicada, no una garantía permanente de seguridad.

## 🌐 Publicación (GitHub Pages + API mock)

**GitHub Pages solo aloja archivos estáticos.** Para que catálogo, vuelos y voucher funcionen desde el sitio público, este repositorio separa el despliegue del frontend y del servidor Node mock:

1. Publica la API Node en Render usando el `render.yaml` de la raíz como **Blueprint**. La API debe responder `https://TU-SERVICIO.onrender.com/api/health`. Puedes elegir otro proveedor Node compatible; no es obligatorio Render.
2. En GitHub → **Settings → Secrets and variables → Actions → Variables**, crea la variable `SOARLODGE_API_ORIGIN` con la URL HTTPS de la API (solo origen, sin `/api`, `/graphql` ni barra final).
3. En GitHub → **Settings → Pages → Build and deployment → Source**, selecciona **GitHub Actions**.
4. En **Actions**, ejecuta el flujo **Publicar Soarlodge en GitHub Pages**, o haz un nuevo push a `main`. El workflow corre `npm run check`, compila con la ruta pública del repositorio y publica `dist/`.
5. Comprueba el sitio `https://<usuario>.github.io/<repositorio>/` y prueba un destino, un vuelo, un hotel y el voucher DEMO. En Pages las rutas usan `#/...` para permitir recargas y enlaces directos.

La API real sigue siendo **mock**: precios y reservas son ficticios. El servidor recalcula los totales. Si usas el servicio gratuito de Render, podría suspenderse por inactividad y la primera consulta podría demorar; abre `/api/health` para despertarlo antes de la demostración. **Hasta que el proveedor y la variable estén configurados, Pages no está operativo.**

### Navegadores y evidencia

Las nueve capturas de Semana 6 se encuentran en `Semana 6/evidencias/`. Las evidencias anteriores permanecen en la entrega de Semana 5 y no se duplican aquí.

| Evidencia técnica | Captura |
| :--- | :--- |
| Jest y RTL: 26 suites y 196 pruebas | [📸 Resultado Jest](./Semana%206/evidencias/01_Jest_RTL.png) |
| Cobertura de terminal | [📸 Parte 1](./Semana%206/evidencias/02_Cobertura_Terminal_Parte1.png) · [📸 Parte 2](./Semana%206/evidencias/02_Cobertura_Terminal_Parte2.png) · [📸 Parte 3](./Semana%206/evidencias/02_Cobertura_Terminal_Parte3.png) |
| Informe HTML de Istanbul | [📸 Cobertura global](./Semana%206/evidencias/03_Cobertura_HTML.png) |

<div align="center">

<img src="./Semana%206/evidencias/03_Cobertura_HTML.png" alt="Informe de cobertura de Soarlodge: 97,20 % de sentencias, 91,37 % de ramas, 97,96 % de funciones y 98,72 % de líneas" width="900" />

</div>

| Flujo funcional | Brave (Chromium) | Firefox (Gecko) |
| :--- | :--- | :--- |
| **Selección de vuelo y alojamiento** | [📸 Captura](./Semana%206/evidencias/04_Brave_Seleccion.png) | [📸 Captura](./Semana%206/evidencias/06_Firefox_Seleccion.png) |
| **Voucher DEMO** | [📸 Captura](./Semana%206/evidencias/05_Brave_Voucher.png) | [📸 Captura](./Semana%206/evidencias/07_Firefox_Voucher.png) |

Ambos navegadores documentan el itinerario de Torres del Paine y su confirmación ficticia, con resultados coherentes. Las capturas no acreditan por sí solas todas las resoluciones, animaciones ni la descarga del voucher. El despliegue en Pages con API pública deberá verificarse por separado una vez configurado.

## 🎯 Correspondencia con los objetivos técnicos

| Área | Evidencia del proyecto |
| :--- | :--- |
| **Consumo REST** | `server/handler.mjs`, `src/lib/api.js` y catálogo de Destinos |
| **Consultas GraphQL** | `server/schema.graphql`, `server/graphql-engine.mjs` y opciones de viaje |
| **Estados y errores** | `useApiResource.js`, `useGraphQLResource.js` y `ResourceStatus.jsx` |
| **Optimización** | Caché TTL de 60 s, solicitudes concurrentes compartidas y filtros locales |
| **Enrutamiento** | `src/App.jsx` y `src/components/SiteLayout.jsx` |
| **Estado persistente** | `FavoritesContext.jsx` y `TripPlannerContext.jsx` |
| **Confirmación ficticia** | `server/bookings.mjs`, `Checkout.jsx` y `Voucher.jsx` |
| **Responsive y accesibilidad** | CSS por dispositivo, decoraciones accesibles y pruebas de regresión |
| **Jest** | 196 pruebas en 26 suites; configuración Babel y jsdom |
| **RTL** | Interacciones, favoritos, planificación, navegación, checkout y voucher |
| **MSW** | Handlers REST y GraphQL, fixtures, errores y aislamiento de pruebas |
| **Cobertura** | 97,20 % sentencias · 97,96 % funciones · 98,72 % líneas · 91,37 % ramas |

Esta tabla resume la implementación técnica; **no supone una calificación ni una validación de puntajes de la rúbrica docente**.

## ✅ Checklist de Semana 6

- [x] Catálogo REST con **9 destinos** y **5 regiones**.
- [x] Navegación React Router, búsqueda, filtros y ordenamiento.
- [x] Consulta GraphQL de vuelos y hoteles ficticios.
- [x] Favoritos y planificador persistentes entre páginas.
- [x] Validaciones de selección, disponibilidad y checkout.
- [x] Descuentos de demostración y voucher imprimible/descargable.
- [x] Diseño Soarlodge adaptable a móvil, tablet y escritorio.
- [x] Errores, cargas, reintentos y caché optimizada.
- [x] Jest, RTL y MSW configurados e integrados en `npm run check`.
- [x] Helpers y fixtures revisados y contratos comprobados.
- [x] Auditoría de código, modularización y documentación interna.
- [x] **388/388 pruebas** aprobadas (192 Node + 196 Jest).
- [x] Cobertura global superior al 90 % en las cuatro métricas.
- [x] Smoke tests, build y auditorías npm aprobados.
- [x] Nueve evidencias técnicas y funcionales de Semana 6.

---

<div align="center">

### ☀️ S O A R L O D G E ✈️

*Un poquito de sol, muchos lugares por descubrir.*

**Desarrollo Frontend II · PFY2202 · Semana 6**

**100 % experiencia de demostración.**

</div>
