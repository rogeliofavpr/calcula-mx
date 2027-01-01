/* =========================================================================
   CalculaMX · Calculadora de aguinaldo
   Requiere: tax-data.js, site.js
   ========================================================================= */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var D = window.DATOS_FISCALES, E = window.FISCAL_EJERCICIO, fmt = window.CalculaMX;

  var form = $('#agui-form');
  if (!form) return;
  var out = $('#agui-result');
  var comparacion = $('#agui-comparacion');
  var trabajadosInput = $('#agui-trabajados');
  var inicioInput = $('#agui-inicio');
  var finInput = $('#agui-fin');
  var estadoFechas = $('#agui-fechas-estado');
  var ejercicio = $('#agui-ejercicio'), mes = $('#agui-mes');
  var inicioAnio, inicioProximoAnio, diasAnio, anio;
  var msPorDia = 86400000;
  ejercicio.value = String(E.anioPredeterminado());
  mes.value = ejercicio.value === '2026' ? '12' : String(E.mesPredeterminado());
  function actualizarAnio() {
    anio = Number(ejercicio.value);
    inicioAnio = Date.UTC(anio, 0, 1);
    inicioProximoAnio = Date.UTC(anio + 1, 0, 1);
    diasAnio = (inicioProximoAnio - inicioAnio) / msPorDia;
    trabajadosInput.max = diasAnio;
    trabajadosInput.value = diasAnio;
    [inicioInput, finInput].forEach(function (campo) {
      campo.min = anio + '-01-01';
      campo.max = anio + '-12-31';
    });
    inicioInput.value = anio + '-07-01';
    finInput.value = finInput.max;
    estadoFechas.textContent = '';
  }
  actualizarAnio();

  function aplicarFechas() {
    var primero = inicioInput.valueAsNumber;
    var ultimo = finInput.valueAsNumber;
    if (!Number.isFinite(primero) || !Number.isFinite(ultimo) ||
        primero < inicioAnio || ultimo >= inicioProximoAnio || ultimo < primero) {
      estadoFechas.textContent = 'Elige dos fechas de ' + anio + ' en orden.';
      return;
    }
    var dias = (ultimo - primero) / msPorDia + 1;
    trabajadosInput.value = dias;
    estadoFechas.textContent = 'Agregamos ' + dias + (dias === 1 ? ' día al cálculo.' : ' días al cálculo.');
    if (fmt.parse($('#agui-sueldo').value) > 0) calcular();
  }

  // El equivalente mensual puede quedar entre dos centavos de la tarifa.
  // Elegimos el tramo por su límite inferior sin redondear la base.
  function isrMensual(base, tarifa) {
    for (var i = tarifa.length - 1; i >= 0; i--) {
      var tramo = tarifa[i];
      if (base >= tramo[0]) return tramo[2] + (base - tramo[0]) * tramo[3] / 100;
    }
    return 0;
  }

  function estimar(sueldoMensual, dias, trabajados, tarifa, uma) {
    var salarioDiario = sueldoMensual / 30;
    var diasPagar = dias * (trabajados / diasAnio);
    var bruto = salarioDiario * diasPagar;
    var exento = Math.min(bruto, D.diasExentosAguinaldo * uma.diaria);
    var gravado = Math.max(0, bruto - exento);
    // Art. 174 RLISR: la tasa del equivalente mensual se aplica a todo
    // el aguinaldo gravado. Esta estimación no incluye subsidio.
    var equivalenteMensual = gravado * 30.4 / 365;
    var tasa = equivalenteMensual > 0
      ? Math.max(0, isrMensual(sueldoMensual + equivalenteMensual, tarifa) - isrMensual(sueldoMensual, tarifa)) / equivalenteMensual
      : 0;
    var isr = gravado * tasa;
    return { salarioDiario: salarioDiario, diasPagar: diasPagar, bruto: bruto, exento: exento,
      gravado: gravado, tasa: tasa, isr: isr, neto: bruto - isr };
  }

  function calcular(e) {
    if (e) e.preventDefault();
    var sueldoMensual = fmt.parse($('#agui-sueldo').value);
    var dias = fmt.parse($('#agui-dias').value);
    var trabajados = fmt.parse(trabajadosInput.value);

    if (!(sueldoMensual > 0) || !Number.isInteger(dias) || dias < 1 || dias > 90 ||
        !Number.isInteger(trabajados) || trabajados < 1 || trabajados > diasAnio) {
      out.innerHTML = '<p class="result-empty">Ingresa tu sueldo mensual bruto y días válidos de aguinaldo y de trabajo.</p>';
      comparacion.hidden = true;
      comparacion.innerHTML = '';
      return;
    }

    var fecha = E.fechaPeriodo(anio, Number(mes.value));
    var tarifa = E.tarifaISR(anio, 'mensual');
    var uma = E.uma(fecha);
    if (!tarifa || !uma) {
      var brutoSinIsr = sueldoMensual / 30 * dias * trabajados / diasAnio;
      out.innerHTML = '<p class="result-caption">AGUINALDO BRUTO ESTIMADO · ' + anio + '</p><p class="result-main">' +
        fmt.mxn(brutoSinIsr) + '</p><p class="result-note">La UMA aplicable al mes de pago está pendiente de publicación. No calculamos exención, ISR ni neto hasta verificarla.</p>';
      comparacion.hidden = true;
      comparacion.innerHTML = '';
      out.dataset.done = '1';
      return;
    }
    var r = estimar(sueldoMensual, dias, trabajados, tarifa, uma);
    var salarioDiario = r.salarioDiario, diasPagar = r.diasPagar, bruto = r.bruto;
    var exento = r.exento, gravado = r.gravado, tasa = r.tasa, isrAguinaldo = r.isr, neto = r.neto;

    var rows = '';
    rows += fila('Salario diario (sueldo ÷ 30)', salarioDiario);
    rows += filaTexto('Días de aguinaldo a pagar', fmt.num(diasPagar, 2) + ' días');
    rows += fila('Aguinaldo bruto', bruto);
    rows += fila('Parte exenta (30 UMA)', -exento);
    rows += fila('Parte gravada', gravado);
    rows += fila('ISR del aguinaldo (tasa ' + fmt.pct(tasa * 100) + ')', -isrAguinaldo);
    rows += filaFuerte('Aguinaldo neto a recibir', neto);

    out.innerHTML =
      '<p class="result-caption">RESULTADO ESTIMADO</p>' +
      '<p class="result-main">' + fmt.mxn(neto) + '</p>' +
      '<p class="result-sub">Aguinaldo neto · bruto ' + fmt.mxn(bruto) + '</p>' +
      '<table class="breakdown"><tbody>' + rows + '</tbody></table>' +
      '<p class="result-note">La ley obliga a pagar mínimo ' + D.diasAguinaldoLey +
      ' días de salario antes del 20 de diciembre (LFT art. 87). Exención con UMA ' +
      'aplicable al mes ' + mes.value + ' del ejercicio ' + anio + ' de ' + fmt.mxn(uma.diaria) + ' e ISR estimado con tarifa ' + anio + ' por el método opcional del art. 174 RLISR, sin subsidio para el empleo.</p>';

    comparacion.hidden = trabajados === diasAnio;
    if (!comparacion.hidden) {
      var completo = estimar(sueldoMensual, dias, diasAnio, tarifa, uma);
      comparacion.innerHTML =
        '<h2 id="agui-comparacion-titulo">Tu aguinaldo frente a un año completo</h2>' +
        '<p>La comparación usa el mismo sueldo y número de días de prestación.</p>' +
        '<div class="table-scroll" tabindex="0" role="region" aria-label="Comparación de aguinaldo"><table class="amort">' +
        '<thead><tr><th scope="col">Escenario</th><th scope="col">Bruto</th><th scope="col">ISR estimado</th><th scope="col">Neto</th></tr></thead>' +
        '<tbody>' + filaComparacion('Tu periodo (' + trabajados + ' días)', r) +
        filaComparacion('Año completo (' + diasAnio + ' días)', completo) + '</tbody></table></div>';
    } else {
      comparacion.innerHTML = '';
    }
    out.dataset.done = '1';
    if (e) fmt.track('calculo_aguinaldo', {});
  }

  function filaComparacion(label, r) {
    return '<tr><th scope="row">' + label + '</th><td>' + fmt.mxn(r.bruto) +
      '</td><td>' + fmt.mxn(r.isr) + '</td><td>' + fmt.mxn(r.neto) + '</td></tr>';
  }

  function fila(label, monto, cls) {
    var c = monto < 0 ? 'neg' : (cls || '');
    return '<tr><td>' + label + '</td><td class="' + c + '">' + fmt.mxn(monto) + '</td></tr>';
  }
  function filaTexto(label, texto) {
    return '<tr><td>' + label + '</td><td>' + texto + '</td></tr>';
  }
  function filaFuerte(label, monto) {
    return '<tr class="strong"><td>' + label + '</td><td>' + fmt.mxn(monto) + '</td></tr>';
  }

  ejercicio.addEventListener('change', function () {
    if (Number(ejercicio.value) > E.anioPredeterminado()) mes.value = '1';
    else if (ejercicio.value === '2026') mes.value = '12';
    actualizarAnio();
    if (out.dataset.done) calcular();
  });
  mes.addEventListener('change', function () { if (out.dataset.done) calcular(); });
  form.addEventListener('submit', calcular);
  form.addEventListener('input', function (e) {
    if (e.target === ejercicio || e.target === mes) return;
    if (e.target === inicioInput || e.target === finInput) {
      estadoFechas.textContent = '';
      return;
    }
    if (e.target === trabajadosInput) estadoFechas.textContent = '';
    if (out.dataset.done) calcular();
  });
  $('#agui-aplicar-fechas').addEventListener('click', aplicarFechas);
})();
