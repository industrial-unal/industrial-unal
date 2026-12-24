// MALLA: los datos del plan coinciden con el Programa Curricular de Ingeniería Industrial (PDF de la Facultad de Minas, 2026)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { json } from './apoyo.mjs';

const datos = () => ({
  asignaturas: json('src/data/malla/asignaturas.json').asignaturas,
  plan: json('src/data/malla/plan.json').semestres,
  ...json('src/data/malla/componentes.json'),
});
const suma = (lista, campo) => lista.reduce((s, x) => s + x[campo], 0);
const CREDITOS_SEMESTRE = [19, 18, 18, 19, 20, 17, 19, 17, 14, 13];
// Copiado del PDF: agrupación → [exigidos, obligatorios, optativos]
const AGRUPACIONES = {
  matematicas: [31, 31, 0], fisica: [8, 8, 0], informatica: [6, 6, 0], 'optativas-fundamentacion': [4, 0, 4],
  materiales: [9, 9, 0], economia: [10, 10, 0], administracion: [14, 14, 0], produccion: [38, 32, 6], proyectos: [10, 10, 0],
  'optativas-disciplinares': [3, 0, 3], 'trabajo-grado': [6, 6, 0], libre: [35, 0, 35],
};
const REQUISITOS = {
  '1000004-M': [], '1000008-M': [], '1000005-M': ['1000004-M'], '1000003-M': ['1000008-M'], '1000007-M': ['1000005-M', '1000003-M'],
  '3010651': ['1000005-M'], '3006915': ['3010651'], '3009137': ['3006915'], '1000019-M': ['1000004-M', '1000008-M'], '1000017-M': ['1000019-M', '1000005-M'],
  '3010435': ['1000003-M'], '3011166': ['3010435'], '3007309': [], '3010478': ['1000019-M'], '3010419': ['3010478', '3007309'],
  '3007202': [], '3010521': ['3010507'], '3010507': ['3010425'], '3010425': ['3010503'], '3010500': ['3010425'], '3010510': ['3010500'], '3010423': ['3010500'], '3010411': ['3010407'],
  '3010503': [], '3010502': ['3010651', '3010419', '3010503'], '3007308': ['3010502', '3010435'], '3010657': [], '3010508': ['3009137'], '3010672': ['3010504', '3010673', '3010508'],
  '3007324': ['1000003-M'], '3007325': ['3007324'], '3007331': ['3007324'], '3010504': ['3007308'], '3010673': [],
  '3010408': ['3010503'], '3010407': ['3010408'], '3010439': ['3010407'], '3007335': [],
  '1000006-M': ['1000005-M'], '3006905': ['1000007-M'], '3006906': ['1000004-M'], '3006907': ['1000005-M', '1000003-M'], '3006935': ['3010651'], '3009297': ['3006915'], '3010394': ['1000005-M'],
  '1000018-M': ['1000020-M'], '1000020-M': ['1000019-M', '1000007-M'], '3006852': [], '3006854': [], '3006871': ['1000019-M'], '3006829': [],
  '3007340': ['3006915'], '3010667': ['3010504'], '3007328': ['3007308', '3007324'], '3007311': ['3007324'], '3007872': ['3010435'], '3010415': ['3010651'], '3007320': ['3009137'], '3008903': ['3007308'], '3010297': ['3006915'],
  '3010524': ['3010425'], '3007323': ['3010524', '3006915'], '3010396': ['3010521', '3010524'], '3010403': ['3010425'], '3010404': [], '3010410': ['3010507'], '3011020': ['3011166'],
  '3011067': ['3011068', '3011011'], '3011068': ['3010411'], '3011011': [], '3010526': ['3010524'],
  '3010674': ['3010407'], '3010537': ['3010407'], '3010668': ['3010407'], '3010669': ['3010407'], '3010535': ['3010439'], '3010518': ['3010651'], '3011283': ['3007324', '3010518'],
};
const CORREQUISITOS = { '3010657': ['3010502'], '3010673': ['3010502'], '3006852': ['1000018-M'], '3006854': ['1000020-M'], '3011283': ['3009137'] };
const ordenado = (pares) => Object.fromEntries(pares.map(([k, v]) => [k, [...v].sort()]).sort());

test('plan: 174 créditos en 10 semestres, con las sumas del PDF', () => {
  const { plan } = datos();
  assert.deepEqual(plan.map((s) => s.creditos), CREDITOS_SEMESTRE);
  assert.equal(suma(plan, 'creditos'), 174);
});

test('plan: los créditos de cada semestre cuadran con sus materias', () => {
  const { plan, asignaturas } = datos();
  const porCodigo = new Map(asignaturas.map((a) => [a.codigo, a]));
  for (const s of plan) {
    const total = s.items.reduce((t, i) => t + (i.tipo === 'bolsa' ? i.creditos : porCodigo.get(i.codigo).creditos), 0);
    assert.equal(total, s.creditos, `semestre ${s.semestre}`);
    for (const i of s.items) if (i.tipo === 'asignatura') assert.equal(porCodigo.get(i.codigo).semestre, s.semestre, i.codigo);
  }
});

test('componentes: 49 fundamentación, 90 disciplinar y 35 libre elección', () => {
  const { componentes, agrupaciones } = datos();
  assert.deepEqual(componentes.map((c) => c.id), ['fundamentacion', 'disciplinar', 'libre']);
  assert.deepEqual(Object.fromEntries(agrupaciones.map((a) => [a.id, [a.exigidos, a.obligatorios, a.optativos]])), AGRUPACIONES);
  assert.deepEqual(componentes.map((c) => suma(agrupaciones.filter((a) => a.componente === c.id), 'exigidos')), [49, 90, 35]);
});

test('asignaturas: códigos únicos, agrupación válida y obligatorias que suman lo exigido', () => {
  const { asignaturas, agrupaciones } = datos();
  assert.equal(new Set(asignaturas.map((a) => a.codigo)).size, asignaturas.length);
  for (const a of asignaturas) {
    assert.match(a.codigo, /^\d{7}(-M)?$/);
    assert.ok(a.nombre.length > 4 && a.creditos > 0, a.codigo);
    assert.ok(agrupaciones.some((g) => g.id === a.agrupacion), `${a.codigo}: ${a.agrupacion}`);
  }
  for (const g of agrupaciones) assert.equal(suma(asignaturas.filter((a) => a.obligatoria && a.agrupacion === g.id), 'creditos'), g.obligatorios, g.id);
});

test('prerrequisitos y correquisitos: iguales al PDF, uno por uno', () => {
  const { asignaturas } = datos();
  assert.deepEqual(ordenado(asignaturas.map((a) => [a.codigo, a.prerrequisitos])), ordenado(Object.entries(REQUISITOS)));
  assert.deepEqual(ordenado(asignaturas.filter((a) => a.correquisitos).map((a) => [a.codigo, a.correquisitos])), ordenado(Object.entries(CORREQUISITOS)));
});

test('prerrequisitos: sin ciclos y siempre de un semestre anterior', () => {
  const { asignaturas } = datos();
  const porCodigo = new Map(asignaturas.map((a) => [a.codigo, a]));
  for (const a of asignaturas.filter((x) => x.semestre)) for (const p of a.prerrequisitos) assert.ok(porCodigo.get(p).semestre < a.semestre, `${p} → ${a.codigo}`);
  const visitar = (codigo, camino) => { assert.ok(!camino.includes(codigo), `ciclo ${camino} ${codigo}`); porCodigo.get(codigo).prerrequisitos.forEach((p) => visitar(p, [...camino, codigo])); };
  asignaturas.forEach((a) => visitar(a.codigo, []));
});

test('requisitos de avance: los porcentajes del PDF', () => {
  const avance = Object.fromEntries(datos().asignaturas.filter((a) => a.requisitosAvance).map((a) => [a.codigo, a.requisitosAvance.map((r) => `${r.porcentaje} ${r.componente}`).sort()]));
  assert.deepEqual(avance, {
    '3010411': ['100 fundamentacion', '70 disciplinar'], '3010404': ['100 fundamentacion'], '3011011': ['100 fundamentacion'],
    '3010408': ['40 fundamentacion'], '3010407': ['20 disciplinar'], '3010439': ['100 fundamentacion', '70 disciplinar'], '3007335': ['100 fundamentacion', '80 disciplinar'],
  });
});

test('trabajo de grado: dice las otras dos formas de cumplirlo', () => {
  assert.match(datos().asignaturas.find((a) => a.codigo === '3007335').nota ?? '', /3010676[\s\S]*3007336/);
});
