// La tarjeta del perfil: una pestaña por área. Sin JavaScript se leen las siete, una tras otra.
import { $, $$, quieto } from './dom.js';

const SALTOS = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
const caja = $('[data-perfil]');

function iniciar() {
  const lista = $('[role="tablist"]', caja), pestanas = $$('[role="tab"]', caja), areas = $$('[data-area]', caja);
  let actual = 0;
  const entrar = (area, sentido) => $$('[data-entra]', area).forEach((n, i) => n.animate(
    [{ opacity: 0, transform: `translateX(${sentido * 24}px)` }, { opacity: 1, transform: 'none' }],
    { duration: 260, delay: i * 45, easing: 'cubic-bezier(.23, 1, .32, 1)', fill: 'backwards' },
  ));

  function ver(i, sentido, animar) {
    actual = (i + areas.length) % areas.length;
    pestanas.forEach((p, k) => { p.setAttribute('aria-selected', String(k === actual)); p.tabIndex = k === actual ? 0 : -1; });
    areas.forEach((a, k) => a.classList.toggle('area--activa', k === actual));
    $('.perfil__barra i', caja).style.transform = `scaleX(${(actual + 1) / areas.length})`;
    $('[data-cuenta]', caja).textContent = `${actual + 1} de ${areas.length}`;
    // En celular las pestañas se deslizan: la elegida queda a la vista sin mover la página
    const p = pestanas[actual];
    lista.scrollTo({ left: p.offsetLeft - (lista.clientWidth - p.offsetWidth) / 2, behavior: quieto() ? 'auto' : 'smooth' });
    if (animar && !quieto()) entrar(areas[actual], sentido);
  }

  // Con el teclado el cambio es inmediato (detail en 0); con el mouse o el dedo, se anima
  pestanas.forEach((p, i) => p.addEventListener('click', (e) => ver(i, Math.sign(i - actual) || 1, e.detail > 0)));
  $$('[data-paso]', caja).forEach((b) => b.addEventListener('click', (e) => ver(actual + Number(b.dataset.paso), Number(b.dataset.paso), e.detail > 0)));
  lista.addEventListener('keydown', (e) => {
    const salto = SALTOS[e.key];
    if (!salto) return;
    e.preventDefault();
    ver(actual + salto, salto, false);
    pestanas[actual].focus();
  });
  // Deslizar el dedo sobre la tarjeta pasa de área
  let desde = null;
  const paneles = $('.perfil__paneles', caja);
  paneles.addEventListener('pointerdown', (e) => { desde = e.pointerType === 'touch' ? e.clientX : null; });
  paneles.addEventListener('pointerup', (e) => {
    const dx = desde === null ? 0 : e.clientX - desde;
    if (Math.abs(dx) > 50) ver(actual - Math.sign(dx), -Math.sign(dx), true);
    desde = null;
  });

  caja.classList.add('perfil--vivo');
  lista.hidden = false;
  $('.perfil__pasos', caja).hidden = false;
  ver(0, 1, false);
}

if (caja) iniciar();
