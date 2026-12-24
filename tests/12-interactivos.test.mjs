// INTERACTIVOS: la tarjeta del perfil del egresado y la galería en movimiento de la portada
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { navegador, servir } from './apoyo.mjs';

let sitio, chrome;
before(async () => { sitio = await servir(); chrome = await navegador(); });
after(async () => { await chrome?.close(); sitio?.cerrar(); });

async function en(accion, { ancho = 1280, ...opciones } = {}) {
  const contexto = await chrome.newContext({ viewport: { width: ancho, height: 800 }, ...opciones });
  contexto.setDefaultTimeout(6000);
  try {
    const p = await contexto.newPage();
    await p.goto(`${sitio.url}/`, { waitUntil: 'networkidle' });
    return await accion(p);
  } finally { await contexto.close(); }
}
const abiertas = (p) => p.locator('#egresado [data-area]:visible h3').allInnerTexts();
const alto = (p) => p.$eval('#egresado .perfil', (n) => Math.round(n.getBoundingClientRect().height));
const tira = (p) => p.$eval('#vida .cinta__t', (n) => n.getBoundingClientRect().left);

describe('perfil del egresado en una tarjeta', () => {
  // En celular, lo que queda entre la barra de arriba y la de abajo; en computador, bajo la barra y con aire
  for (const [ancho, tope] of [[360, 660], [1280, 600]]) {
    test(`a ${ancho} px: siete pestañas, un área a la vez y la tarjeta no salta`, () => en(async (p) => {
      const pestanas = p.locator('#egresado [role="tab"]');
      assert.equal(await pestanas.count(), 7);
      const altos = new Set();
      for (const [i, b] of (await pestanas.all()).entries()) {
        await b.click();
        const ver = await abiertas(p);
        assert.equal(ver.length, 1, `pestaña ${i}: ${ver}`);
        assert.equal(await b.getAttribute('aria-selected'), 'true');
        altos.add(await alto(p));
      }
      assert.equal(altos.size, 1, `alturas ${[...altos]}`);
      assert.ok([...altos][0] <= tope, `la tarjeta mide ${[...altos][0]} y debe caber en ${tope}`);
    }, { ancho }));
  }
  test('se recorre con flechas del teclado y con los botones anterior y siguiente', () => en(async (p) => {
    await p.locator('#egresado [role="tab"]').first().focus();
    await p.keyboard.press('ArrowRight');
    assert.deepEqual(await abiertas(p), ['Diseño industrial']);
    await p.keyboard.press('ArrowLeft');
    await p.keyboard.press('ArrowLeft');
    assert.deepEqual(await abiertas(p), ['Gerencia y evaluación de proyectos']);
    await p.click('#egresado [data-paso="1"]');
    assert.deepEqual(await abiertas(p), ['Relaciones industriales']);
  }));
  test('cada área se entiende: qué haces, un caso y las materias que la preparan', () => en(async (p) => {
    const areas = await p.$$eval('#egresado [data-area]', (n) => n.map((x) => [x.querySelector('[data-caso]')?.textContent.trim().length ?? 0, x.querySelectorAll('[data-materias] li').length, Boolean(x.querySelector('svg'))]));
    assert.equal(areas.length, 7);
    for (const [caso, materias, icono] of areas) assert.ok(caso >= 40 && materias >= 2 && icono, `${caso} ${materias} ${icono}`);
  }));
  test('las materias que nombra existen en la malla', () => en(async (p) => {
    const malla = JSON.parse(readFileSync(new URL('../src/data/malla/asignaturas.json', import.meta.url), 'utf8'));
    const nombres = new Set((Array.isArray(malla) ? malla : malla.asignaturas).map((a) => a.nombre));
    const faltan = (await p.locator('#egresado [data-materias] li').allTextContents()).filter((m) => !nombres.has(m.trim()));
    assert.deepEqual(faltan, []);
  }));
  test('sin JavaScript se leen las siete áreas', () => en(async (p) => assert.equal((await abiertas(p)).length, 7), { javaScriptEnabled: false }));
});

describe('galería de la vida estudiantil', () => {
  test('pasa sola a velocidad media-rápida y tiene diez fotos distintas', () => en(async (p) => {
    await p.locator('#vida .cinta').first().scrollIntoViewIfNeeded();
    const fotos = await p.$$eval('#vida img', (n) => new Set(n.map((x) => x.getAttribute('src'))).size);
    assert.ok(fotos >= 10, `${fotos}`);
    const x0 = await tira(p);
    await p.waitForTimeout(1000);
    const velocidad = Math.abs(await tira(p) - x0);
    assert.ok(velocidad >= 50 && velocidad <= 160, `${velocidad} px por segundo`);
  }));
  test('el botón la detiene y la vuelve a mover', () => en(async (p) => {
    // El puntero se queda sobre el botón: encima de una fila las fotos se detienen a propósito
    const boton = p.locator('#vida-pausa');
    await boton.scrollIntoViewIfNeeded();
    await boton.click();
    const x0 = await tira(p);
    await p.waitForTimeout(500);
    assert.ok(Math.abs(await tira(p) - x0) < 1, 'sigue moviéndose');
    assert.match(await boton.innerText(), /Reanudar/);
    await boton.click();
    await boton.blur();
    await p.waitForTimeout(500);
    assert.ok(Math.abs(await tira(p) - x0) > 10, 'no volvió a moverse');
  }));
  test('con menos movimiento: quieta, sin botón, sin copias y se desliza a mano', () => en(async (p) => {
    await p.locator('#vida .cinta').first().scrollIntoViewIfNeeded();
    const x0 = await tira(p);
    await p.waitForTimeout(400);
    assert.equal(await tira(p), x0);
    assert.equal(await p.locator('#vida-pausa:visible').count(), 0);
    assert.equal(await p.locator('#vida figure:visible').count(), 10);
    assert.equal(await p.$eval('#vida .cinta', (n) => getComputedStyle(n).overflowX), 'auto');
  }, { reducedMotion: 'reduce' }));
});
