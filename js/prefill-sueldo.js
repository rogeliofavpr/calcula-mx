/* Prefill opcional, de un solo uso. No calcula ni envía eventos. */
(function () {
  'use strict';
  var clave = 'calculamx:sueldo-portada:v1';
  try {
    var raw = sessionStorage.getItem(clave);
    if (!raw) return;
    sessionStorage.removeItem(clave);
    var datos = JSON.parse(raw);
    if (!datos || !Number.isFinite(datos.creado) || datos.creado > Date.now() ||
        Date.now() - datos.creado > 30000 || !Number.isFinite(datos.bruto) ||
        datos.bruto <= 0 || datos.bruto > 1e8 || typeof datos.imss !== 'boolean') return;
    var bruto = document.getElementById('isr-income');
    var imss = document.getElementById('isr-imss');
    var periodo = document.getElementById('isr-period');
    if (!bruto || !imss || !periodo || bruto.value) return;
    bruto.value = datos.bruto.toFixed(2);
    imss.checked = datos.imss;
    periodo.value = 'mensual';
    document.getElementById('sueldo-desde-portada').hidden = false;
  } catch (_) {
    // Si el navegador no permite almacenamiento, se usa el formulario normal.
  }
})();
