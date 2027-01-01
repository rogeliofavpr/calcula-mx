/* =========================================================================
   CalculaMX · Calculadora de finiquito (y liquidación si aplica)
   Requiere: tax-data.js, site.js
   ========================================================================= */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var D = window.DATOS_FISCALES, F = window.FISCAL, E = window.FISCAL_EJERCICIO, fmt = window.CalculaMX;

  var form = $('#fini-form');
  if (!form) return;
  var out = $('#fini-result');
  var selectorMotivo = $('#fini-motivo');
  var opcion20 = $('#fini-20-opcion');
  var incluir20 = $('#fini-20-dias');

  function actualizarOpcion20() {
    var puedeSimular = selectorMotivo.value === 'injustificado';
    opcion20.hidden = !puedeSimular;
    incluir20.disabled = !puedeSimular;
    if (!puedeSimular) incluir20.checked = false;
  }
  var DIA_MS = 86400000;

  function parseFecha(v) {
    if (!v) return null;
    var p = v.split('-');
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }

  /* Años completos de servicio entre dos fechas (cuenta calendario, no 365.25). */
  function aniosCompletos(ingreso, salida) {
    var a = salida.getFullYear() - ingreso.getFullYear();
    var m = salida.getMonth() - ingreso.getMonth();
    var d = salida.getDate() - ingreso.getDate();
    if (m < 0 || (m === 0 && d < 0)) a--;
    return Math.max(0, a);
  }

  /* Fecha del último aniversario laboral cumplido antes/igual a "salida". */
  function ultimoAniversario(ingreso, anios) {
    var f = new Date(ingreso.getTime());
    f.setFullYear(ingreso.getFullYear() + anios);
    return f;
  }

  function diasEntre(a, b) {
    return Math.round((b.getTime() - a.getTime()) / DIA_MS);
  }

  function calcular(e) {
    if (e) e.preventDefault();

    var sueldoMensual = fmt.parse($('#fini-sueldo').value);
    var ingreso = parseFecha($('#fini-ingreso').value);
    var fechaSalida = $('#fini-salida').value;
    var salida = parseFecha(fechaSalida);
    var zona = $('#fini-zona').value;
    var motivo = selectorMotivo.value; /* renuncia | injustificado | otro */
    var diasAguiLey = fmt.parse($('#fini-dias-aguinaldo').value) || D.diasAguinaldoLey;
    var vacacionesTomadas = fmt.parse($('#fini-vac-tomadas').value) || 0;

    if (!(sueldoMensual > 0) || !ingreso || !salida || salida <= ingreso) {
      out.innerHTML = '<p class="result-empty">Completa sueldo, fecha de ingreso y fecha de salida (la salida debe ser posterior al ingreso).</p>';
      return;
    }

    var minimo = E.salarioMinimo(fechaSalida, zona);
    if (minimo == null) {
      out.innerHTML = '<p class="result-empty">Elige una salida de 2026 o 2027 y la zona aplicable; no hay datos verificados de otros ejercicios.</p>';
      return;
    }
    var uma = E.uma(fechaSalida);
    var fiscalCompleto = fechaSalida < '2027-01-01' && uma != null;
    var salarioDiario = sueldoMensual / 30;
    var anios = aniosCompletos(ingreso, salida);
    var aniversario = ultimoAniversario(ingreso, anios);
    var diasAnioActual = Math.min(365, Math.max(0, diasEntre(aniversario, salida) + 1));
    var fraccionAnioActual = diasAnioActual / 365;

    /* ---- Aguinaldo proporcional (año calendario, LFT art. 87) ---- */
    var inicioAnioCal = new Date(salida.getFullYear(), 0, 1);
    var inicioConteoAgui = ingreso > inicioAnioCal ? ingreso : inicioAnioCal;
    var diasAnioCal = Math.min(365, Math.max(0, diasEntre(inicioConteoAgui, salida) + 1));
    var diasAguiPagar = diasAguiLey * (diasAnioCal / 365);
    var montoAguinaldo = salarioDiario * diasAguiPagar;
    var exentoAgui = fiscalCompleto ? Math.min(montoAguinaldo, D.diasExentosAguinaldo * uma.diaria) : 0;
    var gravadoAgui = Math.max(0, montoAguinaldo - exentoAgui);
    var isrAgui = fiscalCompleto ? F.isrPagoExtraordinario(sueldoMensual, gravadoAgui) : null;

    /* ---- Vacaciones y prima vacacional proporcionales (LFT art. 76 y 80) ---- */
    var diasVacTabla = F.diasVacacionesLFT(anios + 1);
    var diasVacGeneradas = diasVacTabla * fraccionAnioActual;
    var diasVacAPagar = Math.max(0, diasVacGeneradas - vacacionesTomadas);
    var montoVacaciones = salarioDiario * diasVacAPagar;
    var montoPrimaVacacional = montoVacaciones * D.primaVacacionalMinima;

    /* ---- Prima de antigüedad (LFT art. 162) ----
       Aplica en cualquier separación salvo renuncia voluntaria con menos
       de 15 años de servicio. Salario topado a 2 × salario mínimo diario. */
    var aplicaPrimaAntig = motivo !== 'renuncia' || anios >= 15;
    var salarioTopado = Math.min(salarioDiario, minimo * D.primaAntiguedadToleMultiploSM);
    var diasPrimaAntig = D.diasPrimaAntiguedadPorAnio * (anios + fraccionAnioActual);
    var montoPrimaAntig = aplicaPrimaAntig ? salarioTopado * diasPrimaAntig : 0;

    /* ---- Indemnización constitucional y escenario opcional (LFT arts. 48–50) ---- */
    var esInjustificado = motivo === 'injustificado';
    var montoIndemnizacion90 = esInjustificado ? salarioDiario * D.diasIndemnizacionConstitucional : 0;
    var dias20PorAnio = D.diasPorAnioDespidoInjustificado * (anios + fraccionAnioActual);
    var simular20 = esInjustificado && incluir20.checked;
    var monto20Dias = simular20 ? salarioDiario * dias20PorAnio : 0;

    /* ---- ISR sobre prima de antigüedad + indemnizaciones (LISR art. 93-XIII):
       exentas hasta 90 UMA por cada año de servicio; el excedente se grava
       con el mismo método de tasa incremental. ---- */
    var totalSeparacion = montoPrimaAntig + montoIndemnizacion90 + monto20Dias;
    var exentoSeparacion = fiscalCompleto ? Math.min(totalSeparacion, D.umaExentaPorAnioSeparacion * uma.diaria * Math.max(1, anios)) : 0;
    var gravadoSeparacion = Math.max(0, totalSeparacion - exentoSeparacion);
    var isrSeparacion = fiscalCompleto ? F.isrPagoExtraordinario(sueldoMensual, gravadoSeparacion) : null;

    var totalBruto = montoAguinaldo + montoVacaciones + montoPrimaVacacional + totalSeparacion;
    var totalIsr = fiscalCompleto ? isrAgui.isr + isrSeparacion.isr : null;
    var totalNeto = fiscalCompleto ? totalBruto - totalIsr : null;

    var rows = '';
    rows += seccion('Finiquito (aplica siempre)');
    rows += fila('Aguinaldo proporcional (' + fmt.num(diasAguiPagar, 1) + ' días)', montoAguinaldo);
    rows += fila('Vacaciones proporcionales (' + fmt.num(diasVacAPagar, 1) + ' días)', montoVacaciones);
    rows += fila('Prima vacacional (25%)', montoPrimaVacacional);
    if (aplicaPrimaAntig || esInjustificado) {
      rows += seccion('Liquidación adicional');
      if (aplicaPrimaAntig) rows += fila('Prima de antigüedad (' + fmt.num(diasPrimaAntig, 1) + ' días, salario topado a ' + fmt.mxn(minimo * D.primaAntiguedadToleMultiploSM) + ' diarios)', montoPrimaAntig);
      if (esInjustificado) {
        rows += fila('Indemnización constitucional (90 días)', montoIndemnizacion90);
        if (simular20) rows += fila('Escenario: 20 días por año (' + fmt.num(dias20PorAnio, 1) + ' días)', monto20Dias);
      }
    }
    rows += filaFuerte('Total bruto', totalBruto);
    if (fiscalCompleto) {
      rows += fila('ISR estimado sobre aguinaldo y pagos por separación', -totalIsr);
      rows += filaFuerte('Total neto estimado', totalNeto);
    }

    out.innerHTML =
      '<p class="result-caption">' + (fiscalCompleto ? 'RESULTADO NETO ESTIMADO (2026)' : 'RESULTADO BRUTO ESTIMADO (2027)') + '</p>' +
      '<p class="result-main">' + fmt.mxn(fiscalCompleto ? totalNeto : totalBruto) + '</p>' +
      '<p class="result-sub">' + anios + ' año(s) completo(s) de antigüedad' +
      (esInjustificado ? ' · ' + (simular20 ? 'escenario con 20 días por año' : 'escenario sin 20 días por año') : '') + '</p>' +
      '<table class="breakdown"><tbody>' + rows + '</tbody></table>' +
      '<p class="result-note">Salario mínimo diario de ' + (zona === 'frontera' ? 'zona fronteriza' : 'zona general') + ': ' + fmt.mxn(minimo) + '. ' +
      (fiscalCompleto ? 'UMA diaria aplicable: ' + fmt.mxn(uma.diaria) + '. ' :
        'Las tarifas salariales 2027 están verificadas, pero el ISR de pagos por separación y el neto 2027 no se estiman hasta validar su método específico. ' +
        (uma ? 'En enero sigue vigente la UMA 2026 de ' + fmt.mxn(uma.diaria) + ' diarios. ' :
          'La UMA 2027 aplicable a partir de febrero está pendiente de publicación. ')) +
      '</p><p class="result-note">' +
      (esInjustificado ? 'La indemnización se aproxima con el sueldo mensual capturado; el salario integrado aplicable puede ser distinto. ' : '') +
      'No incluye días de sueldo pendientes de pago, PTU, horas extra ni comisiones. ' +
      'La prima vacacional y las vacaciones se calcularon sin exención de ISR aparte (en la práctica suelen ' +
      'quedar cubiertas por su propio tope legal). Estimación educativa — para tu finiquito real confirma con ' +
      'RH o un abogado laboral; si hay conflicto, acude a la PROFEDET.</p>';

    fmt.track('calculo_finiquito', { motivo: motivo, anios: anios });
    out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function seccion(titulo) {
    return '<tr class="section"><td colspan="2">' + titulo + '</td></tr>';
  }
  function fila(label, monto) {
    return '<tr><td>' + label + '</td><td class="' + (monto < 0 ? 'neg' : '') + '">' + fmt.mxn(monto) + '</td></tr>';
  }
  function filaFuerte(label, monto) {
    return '<tr class="strong"><td>' + label + '</td><td>' + fmt.mxn(monto) + '</td></tr>';
  }

  selectorMotivo.addEventListener('change', actualizarOpcion20);
  actualizarOpcion20();
  form.addEventListener('submit', calcular);
})();
