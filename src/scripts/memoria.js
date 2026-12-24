// La única puerta a lo que se guarda en este navegador. Nada sale del dispositivo.
export const CLAVES = { avance: 'industrial.avance.v1', corone: 'industrial.corone.v1', conversor: 'industrial.conversor.v1', instalada: 'industrial.instalada', saludo: 'industrial.saludo' };

export function recordar(clave) {
  try { return JSON.parse(localStorage.getItem(clave)); } catch { return null; }
}
/** Devuelve false si el navegador no deja guardar (modo privado o sin espacio) */
export function guardar(clave, valor) {
  try { localStorage.setItem(clave, JSON.stringify(valor)); return true; } catch { return false; }
}
export function olvidar(clave) {
  try { localStorage.removeItem(clave); return true; } catch { return false; }
}
/** Lo que dura solo mientras la pestaña esté abierta */
export function yaPaso(clave) {
  try {
    const antes = sessionStorage.getItem(clave) !== null;
    sessionStorage.setItem(clave, '1');
    return antes;
  } catch { return false; }
}
