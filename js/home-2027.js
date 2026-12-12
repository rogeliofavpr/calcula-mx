/* CalculaMX: simulaciones rápidas de la portada. No modifica las calculadoras. */
(function () {
  'use strict';
  var byId = function (id) { return document.getElementById(id); };
  var fmt = window.CalculaMX, fiscal = window.FISCAL;
  var buttons = Array.from(document.querySelectorAll('[data-calc]'));
  if (!buttons.length || !fmt || !fiscal) return;
  var modo = 'salary';

  function importe(id) {
    var v = byId(id).value.trim();
    if (!/^\d+(?:[.,]\d{1,2})?$|^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/.test(v)) return NaN;
    return fmt.parse(v);
  }
  function barra(neto, deducciones) {
    byId('m1').style.width = Math.min(100, Math.max(0, neto)) + '%';
    byId('m2').style.width = Math.min(100, Math.max(0, deducciones)) + '%';
  }
  function render() {
    var sueldo = modo === 'salary';
    var total = importe(sueldo ? 'bruto' : 'capital');
    var tasa = sueldo ? 0 : fmt.parseTasa(byId('tasa').value);
    byId('rlabel').textContent = sueldo ? 'Neto mensual estimado' : 'Interés bruto en 30 días';
    byId('rnote').textContent = sueldo
      ? 'Estimación mensual con datos fiscales ' + window.DATOS_FISCALES.anioVigente + '.'
      : 'Ejemplo simple: sin impuestos ni reinversión.';
    byId('rmore').href = sueldo ? '/sueldo-neto' : '/rendimientos';
    if (!(total > 0 && total <= 1e8 && tasa >= 0 && tasa <= 100)) {
      byId('amount').textContent = '—';
      byId('rdetail').textContent = sueldo
        ? 'Ingresa un sueldo entre $0.01 y $100 millones.'
        : 'Ingresa un saldo válido y una tasa anual entre 0 y 100 %.';
      barra(0, 0);
      return;
    }
    if (sueldo) {
      var r = fiscal.retencionMensual(total, byId('imss').value === '1');
      byId('amount').textContent = fmt.mxn(r.neto);
      byId('rdetail').textContent = 'ISR neto ' + fmt.mxn(r.isrRetener) + ' · IMSS ' + fmt.mxn(r.imss);
      barra(r.neto / total * 100, (r.isrRetener + r.imss) / total * 100);
    } else {
      // Ilustración de interés simple con base de 365 días; el simulador
      // completo conserva sus propias reglas por producto, plazo e impuestos.
      var interes = total * tasa / 100 * 30 / 365;
      byId('amount').textContent = fmt.mxn(interes);
      byId('rdetail').textContent = 'Saldo de ejemplo al día 30: ' + fmt.mxn(total + interes);
      barra(tasa, 0);
    }
  }
  function elegir(nuevo) {
    modo = nuevo;
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.calc === modo)); });
    byId('salary').hidden = modo !== 'salary';
    byId('save').hidden = modo !== 'save';
    render();
  }
  buttons.forEach(function (b) { b.addEventListener('click', function () { elegir(b.dataset.calc); }); });
  ['bruto', 'capital', 'tasa'].forEach(function (id) { byId(id).addEventListener('input', render); });
  byId('imss').addEventListener('change', render);
  render();
})();
