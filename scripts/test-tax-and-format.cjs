'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');

const window = {};
const context = { window, localStorage: { getItem: () => 'no' }, document: {
  querySelectorAll: () => [], querySelector: () => null, addEventListener: () => {}
} };
for (const file of ['tax-data.js', 'site.js']) {
  runInNewContext(readFileSync(join(__dirname, '../js', file), 'utf8'), context);
}
const { FISCAL, CalculaMX: fmt } = window;
const centavos = valor => Math.round(valor * 100);

test('ISR anual: importes y límites del Anexo 8, sección C.II', () => {
  const inferiores = [0.01, 10135.12, 86022.12, 151176.20, 175735.67, 210403.70,
    424353.98, 668840.15, 1276925.99, 1702567.98, 5107703.93];
  const cuotas = [0, 19459, 505137, 1214013, 1606964, 2228214, 6798192,
    12548507, 30791081, 44411623, 160186246];
  const tasas = [1.92, 6.40, 10.88, 16, 17.92, 21.36, 23.52, 30, 32, 34, 35];
  const anual = FISCAL.tarifa('anual');
  assert.equal(anual.length, 11);
  inferiores.forEach((li, i) => {
    const ls = i + 1 < inferiores.length ? (centavos(inferiores[i + 1]) - 1) / 100 : Infinity;
    assert.deepEqual(Array.from(anual[i]), [li, ls, cuotas[i] / 100, tasas[i]]);
    assert.equal(centavos(FISCAL.isr(li, anual)), cuotas[i]);
    if (Number.isFinite(ls)) {
      assert.equal(centavos(FISCAL.isr(ls, anual)), Math.round(cuotas[i] + (ls - li) * tasas[i]));
      assert.equal(FISCAL.isr(ls + 0.004, anual), FISCAL.isr(ls, anual));
      assert.equal(FISCAL.isr(ls + 0.006, anual), FISCAL.isr(inferiores[i + 1], anual));
    }
  });
  assert.equal(FISCAL.isr(0, anual), 0);
  assert.equal(FISCAL.isr(0.004, anual), 0);
  assert.equal(centavos(FISCAL.isr(424354, anual)), 6798192);
  assert.equal(centavos(FISCAL.isr(10000000, anual)), 331416608);
});

test('El formato MXN sigue funcionando y acepta coma decimal explícita', () => {
  for (const [texto, esperado] of [
    ['12,000', 12000], ['12,000.50', 12000.5], ['$12,000.50 MXN', 12000.5],
    ['1,234,567', 1234567], ['10.625', 10.625], ['6,25', 6.25],
    ['0,5', 0.5], ['1.234,56', 1234.56], ['-2,50', -2.5], ['', 0]
  ]) assert.equal(fmt.parse(texto), esperado, texto);
});

test('La tasa personalizada acepta punto y coma, no agrupaciones ni entradas inválidas', () => {
  for (const valor of ['6,25', '6.25', '6,250', '6,250 %']) assert.equal(fmt.parseTasa(valor), 6.25);
  assert.equal(fmt.parseTasa('0'), 0);
  for (const valor of ['', '6,2.5', '6,,25', '1,234,567', '-1', 'tasa 6', '%']) {
    assert.ok(Number.isNaN(fmt.parseTasa(valor)), valor);
  }
});
