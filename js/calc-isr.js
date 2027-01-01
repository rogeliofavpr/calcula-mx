/* =========================================================================
   CalculaMX · Calculadora de ISR (retención sobre sueldos y salarios)
   Requiere: tax-data.js, site.js
   ========================================================================= */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var D = window.DATOS_FISCALES, F = window.FISCAL, E = window.FISCAL_EJERCICIO, fmt = window.CalculaMX;

  var form = $('#isr-form');
  if (!form) return;
  var out = $('#isr-result');
  var ejercicio = $('#isr-ejercicio'), mes = $('#isr-mes');
  ejercicio.value = String(E.anioPredeterminado());
  mes.value = String(E.mesPredeterminado());
  var nombresMes = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];

  function periodoTexto(p) {
    return p === 'quincenal' ? 'quincenal' : (p === 'anual' ? 'anual' : 'mensual');
  }

  function calcular(e) {
    if (e) e.preventDefault();
    var bruto = fmt.parse($('#isr-income').value);
    var periodo = $('#isr-period').value;
    var conImss = $('#isr-imss').checked;
    var anio = Number(ejercicio.value), numeroMes = Number(mes.value);
    var fecha = E.fechaPeriodo(anio, numeroMes);
    var uma = E.uma(fecha);
    var fechaTexto = nombresMes[numeroMes-1] + ' ' + anio;

    if (!(bruto > 0)) {
      out.innerHTML = '<p class="result-empty">Ingresa un salario mayor a cero.</p>';
      return;
    }

    var tarifa = E.tarifaISR(anio, periodo);
    if (!tarifa || !fecha) {
      out.innerHTML = '<p class="result-empty">Elige un ejercicio y periodo disponibles.</p>';
      return;
    }
    var isrCausado = F.isr(bruto, tarifa);
    // El subsidio depende del ingreso mensual; con pago de 15 días se estima
    // un equivalente mensual constante de 30.4 días y se prorratea por 15/30.4.
    var baseMensual = periodo === 'quincenal' ? bruto * 30.4 / 15 : bruto;
    var subsidio = periodo === 'anual' ? 0 : E.subsidioPeriodo(fecha, baseMensual, periodo === 'quincenal' ? 15 : null);
    var disponibleNeto = uma != null && subsidio != null && !(anio === 2027 && periodo === 'anual');
    var isrRetener = subsidio == null ? null : Math.max(0, isrCausado - subsidio);

    var imss = 0;
    if (conImss && disponibleNeto) {
      var brutoMensual = periodo === 'anual' ? bruto / 12
                        : (periodo === 'quincenal' ? bruto * 2 : bruto);
      imss = E.imssMensual(brutoMensual * F.factorIntegracionMinimo, uma);
      if (periodo === 'anual') imss *= 12;
      else if (periodo === 'quincenal') imss /= 2;
    }

    var neto = disponibleNeto ? bruto - isrRetener - imss : null;
    var tasa = isrRetener == null ? null : (isrRetener / bruto) * 100;
    var pTxt = periodoTexto(periodo);

    var rows = '';
    rows += fila('Salario bruto ' + pTxt, bruto);
    rows += fila('ISR según tarifa (art. ' + (periodo === 'anual' ? '152' : '96') + ')', -isrCausado);
    if (subsidio > 0) rows += fila('Subsidio para el empleo', subsidio, 'pos');
    if (isrRetener != null) rows += filaFuerte(periodo === 'anual' ? 'ISR estimado del ejercicio' : 'ISR a retener', -isrRetener);
    if (conImss && disponibleNeto) rows += fila('Cuota IMSS del trabajador (estimada)', -imss);

    out.innerHTML =
      '<p class="result-caption">' + (disponibleNeto ? 'RESULTADO ESTIMADO' : 'ISR SEGÚN TARIFA · SIN NETO') + '</p>' +
      '<p class="result-main">' + fmt.mxn(disponibleNeto ? neto : isrCausado) + '</p>' +
      '<p class="result-sub">' + (periodo === 'anual' ? 'Ejercicio ' + anio : fechaTexto) + ' · ' +
      (disponibleNeto ? 'Salario neto ' + pTxt + ' estimado · tasa efectiva de ISR ' + fmt.pct(tasa) : 'No se estima salario neto para este periodo') + '</p>' +
      '<table class="breakdown"><tbody>' + rows + '</tbody></table>' +
      '<p class="result-note">Cálculo con la tarifa ISR del ejercicio ' + anio +
      (conImss && disponibleNeto ? ' y UMA del mes elegido para estimar el IMSS' : '') + 
      (periodo === 'quincenal' ? '. Tarifa de 15 días; el subsidio se estima con el equivalente mensual del pago (30.4 / 15) y se prorratea por 15 / 30.4. Si tus ingresos varían, el resultado puede cambiar' : '') +
      (periodo === 'anual' && anio === 2026 && conImss ? '. La cuota anual IMSS es una aproximación de 12 meses con la UMA seleccionada' : '') +
      (!disponibleNeto ? '. La UMA 2027 desde febrero está pendiente; no se presupone un subsidio ni cuota IMSS para meses no verificados o el año completo' : '') +
      '. Es una estimación educativa; tu recibo de nómina puede variar por percepciones ' +
      'exentas, cálculo por periodos o ajuste anual.</p>';

    fmt.track('calculo_isr', { periodo: periodo, con_imss: conImss });
  }

  function fila(label, monto, cls) {
    var c = monto < 0 ? 'neg' : (cls || '');
    return '<tr><td>' + label + '</td><td class="' + c + '">' + fmt.mxn(monto) + '</td></tr>';
  }
  function filaFuerte(label, monto) {
    return '<tr class="strong"><td>' + label + '</td><td>' + fmt.mxn(monto) + '</td></tr>';
  }

  ejercicio.addEventListener('change', function () {
    if (Number(ejercicio.value) > E.anioPredeterminado()) mes.value = '1';
    if (out.dataset.done) calcular();
  });
  mes.addEventListener('change', function () { if (out.dataset.done) calcular(); });
  form.addEventListener('submit', calcular);
  form.addEventListener('input', function () { if (out.dataset.done) calcular(); });
  form.addEventListener('submit', function () { out.dataset.done = '1'; });
})();
