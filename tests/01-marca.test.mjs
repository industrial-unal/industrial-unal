// MARCA: los logos oficiales del manual de Ingeniería Industrial, sus colores, sus letras y los íconos de la app
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ, contraste, hay, json, leer, tokens } from './apoyo.mjs';

// Huella de cada SVG tal como venía en «Industrial Logos y tokens.zip»: el manual prohíbe redibujarlos
const OFICIALES = {
  'public/img/marca/horizontal.svg': '1c0aff929131f62b7c594b73768fafa3984c94aa2910657965c3020b9862b638',
  'public/img/marca/negativo.svg': '5732ede9e1c8271d5d4eaa6195b30cc266c0aa77431a35f0dd1067812db8c4fb',
  'public/img/marca/principal-sello.svg': '9ad2cf81dcf0ac664a0fcf6fc0f4c3032ec0f621842756dc6fcf88209f986d5e',
  'public/img/marca/simbolo.svg': 'c00ca33ec1d803207c7d35a3bd8ca85949fdc3bfa325cdd28672332714991942',
  'public/img/marca/icono-app.svg': '43e95f87129805e06f782610b4c5fd6d9b116dd2cb83f2b10fd4b47e5719421d',
  'public/favicon.svg': '95b3069a891b28f4488091e823b106a407b1603b16117f67ac34d07266de8a18',
};

test('marca: los logos son los del manual, sin redibujar', () => {
  for (const [ruta, huella] of Object.entries(OFICIALES)) {
    assert.equal(createHash('sha256').update(readFileSync(join(RAIZ, ruta))).digest('hex'), huella, ruta);
    assert.doesNotMatch(leer(ruta), /<text|<image|font-family|<script/, `${ruta}: solo trazos`);
  }
});

test('marca: la paleta es la del manual', () => {
  const t = tokens();
  const MANUAL = { noche: '#2e1a47', morado: '#54289a', violeta: '#7c4de0', lila: '#a98bfa', amarillo: '#ffb612', niebla: '#f3f4f6', carbon: '#434a54' };
  for (const [nombre, hex] of Object.entries(MANUAL)) assert.equal(t.get(nombre)?.toLowerCase(), hex, nombre);
});

test('marca: Montserrat para el nombre y Barlow para leer', () => {
  const t = tokens();
  assert.match(t.get('f-titulo') ?? '', /^'Montserrat'/);
  assert.match(t.get('f-texto') ?? '', /^'Barlow'/);
  assert.ok(!hay('src/fonts/civil-perfil.woff2'), 'la letra de Civil no viaja a Industrial');
});

test('color: todo par de texto y fondo cumple WCAG AA', () => {
  const t = tokens();
  const PARES = [
    ['noche', 'niebla'], ['noche', 'blanco'], ['noche', 'amarillo'], ['noche', 'lila'], ['noche', 'violeta-claro'], ['gris', 'niebla'], ['gris', 'blanco'],
    ['blanco', 'noche'], ['blanco', 'morado'], ['blanco', 'violeta'], ['violeta', 'blanco'], ['morado', 'niebla'], ['morado', 'violeta-claro'], ['lila', 'noche'], ['amarillo', 'noche'],
    ['exito', 'blanco'], ['peligro', 'blanco'],
  ];
  for (const [a, b] of PARES) {
    const c = contraste(t.get(a), t.get(b));
    assert.ok(c >= 4.5, `${a} sobre ${b}: ${c.toFixed(2)}`);
  }
});

test('íconos: tienen el tamaño que anuncian y el manifest los encuentra', async () => {
  const { default: sharp } = await import('sharp');
  for (const [ruta, ancho, alto] of [['public/apple-touch-icon.png', 180, 180], ['public/img/app/icono-192.png', 192, 192], ['public/img/app/icono-512.png', 512, 512], ['public/img/app/icono-maskable.png', 512, 512], ['public/img/og.jpg', 1200, 630]]) {
    const m = await sharp(join(RAIZ, ruta)).metadata();
    assert.deepEqual([m.width, m.height], [ancho, alto], ruta);
  }
  assert.ok(statSync(join(RAIZ, 'public/img/og.jpg')).size < 300_000);
  const manifiesto = json('public/manifest.webmanifest');
  assert.match(manifiesto.name, /Industrial/);
  assert.equal(manifiesto.background_color.toLowerCase(), tokens().get('niebla').toLowerCase());
  assert.ok(manifiesto.icons.some((i) => i.purpose === 'maskable'));
  for (const i of manifiesto.icons) assert.ok(hay(`public${i.src}`), i.src);
});

test('barra: los íconos son la variación de Industrial', () => {
  const barra = leer('src/components/Barra.astro');
  for (const icono of ['warehouse', 'chart-no-axes-combined', 'workflow', 'route', 'badge-percent', 'calculator', 'clipboard-list']) {
    assert.ok(barra.includes(`'${icono}'`) && hay(`src/iconos/${icono}.svg`), icono);
  }
});
