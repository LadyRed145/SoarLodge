// Pruebas unitarias adaptadas de la suite original de Soarlodge.
// Ejecutadas mediante Jest, conservando las comprobaciones funcionales.

import assert from "node:assert/strict";
import {
  cleanTravelerNameInput,
  validTravelerName,
  validTravelerEmail
} from "../src/lib/customer-validation.js";

test('Nombre completo: permite letras Unicode, ñ y espacios; rechaza dígitos y signos', () => {
  for (const name of ['Ana', 'María José', 'Ñuñoa', 'Élodie Lefèvre', '李 小龍']) {
    assert.equal(validTravelerName(name), true, name);
  }
  for (const name of ['A', '', 'Ana123', 'Pedro?', 'Ana-Díaz', 'M@ria', 'Ana   Pérez', ' Ana\nDíaz ', 'Ana\n', 'Ana\t', '12345']) {
    assert.equal(validTravelerName(name), false, name);
  }
  assert.equal(cleanTravelerNameInput('María  José123!'), 'María José');
  assert.equal(cleanTravelerNameInput('  Ángeles#2 García'), 'Ángeles García');
});


test('Correo: acepta correos habituales y rechaza dominios incompletos y formatos dañados', () => {
  for (const email of ['ana@example.com', 'maria.jose+viajes@correo.com.ar', 'n.t-1@ejemplo.cl', 'a@b.org', 'abc_123@sub.dominio.net']) {
    assert.equal(validTravelerEmail(email), true, email);
  }
  for (const email of ['', 'sin-arroba.com', 'ana@', '@dominio.cl', 'ana@@dominio.cl', 'ana@dominio',
    'ana@dominio.c', 'ana..diaz@dominio.cl', '.ana@dominio.cl', 'ana.@dominio.cl',
    'ana@-dominio.cl', 'ana@dominio-.cl', 'ana@dominio..cl', 'ana@dominio.c_l',
    'ana nombre@dominio.cl', 'ana@dominio.cl ', 'ana@dominio.cl<script>']) {
    assert.equal(validTravelerEmail(email), false, email);
  }
});
