import { graphql } from "msw";

/** Origen de jsdom; las rutas relativas son resueltas por setup.js. */
export const MOCK_ORIGIN = "http://localhost";
export const ENDPOINTS = Object.freeze({
  health: `${MOCK_ORIGIN}/api/health`,
  regions: `${MOCK_ORIGIN}/api/regions`,
  destinations: `${MOCK_ORIGIN}/api/destinations`,
  destination: `${MOCK_ORIGIN}/api/destinations/:id`,
  bookings: `${MOCK_ORIGIN}/api/bookings`,
  graphql: `${MOCK_ORIGIN}/graphql`,
});
export const GQL = graphql.link(ENDPOINTS.graphql);
