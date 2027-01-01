/* =========================================================================
   CalculaMX · DATOS FISCALES — FUENTE ÚNICA
   -------------------------------------------------------------------------
   ⚠️  REVISAR Y ACTUALIZAR CADA AÑO (enero–febrero).

   Fuentes oficiales:
     · Tarifas ISR ......... Anexo 8 de la Resolución Miscelánea Fiscal (DOF
                             28/12/2025) y arts. 96, 96-bis y 152 de la LISR.
     · UMA ................. INEGI, DOF 08/01/2026 (vigente desde 01/02/2026).
     · Salario mínimo ..... CONASAMI, DOF 09/12/2025 (vigente desde 01/01/2026).
     · Subsidio al empleo . Decreto DOF 01/05/2024 + actualización 2026.

   ÚLTIMA REVISIÓN DE ESTOS VALORES:  2026-09-08  (ejercicio 2026)
   ========================================================================= */

const DATOS_FISCALES = {

  /* Ejercicio fiscal al que corresponden las tarifas mostradas. */
  anioVigente: 2026,
  /* Fecha legible de la última revisión de estos datos. */
  revisado: '8 de septiembre de 2026',

  /* UMA — Unidad de Medida y Actualización, 2026. */
  umaDiaria: 117.31,
  umaMensual: 3566.22,   /* diaria × 30.4 (publicada por INEGI) */
  umaAnual: 42794.64,

  /* Retención de ISR sobre intereses (LIF 2026, DOF 07/11/2025): 0.90 % anual
     sobre el CAPITAL que genera los intereses, no sobre el interés. Es un
     pago provisional que se acredita en la declaración anual. */
  retencionIntereses: 0.009,

  /* Salario mínimo general diario, 2026 (Zona Libre de la Frontera Norte: 440.87). */
  salarioMinimoDiario: 315.04,
  salarioMinimoZLFN: 440.87,

  /* Aguinaldo. */
  diasAguinaldoLey: 15,          /* LFT art. 87 */
  diasExentosAguinaldo: 30,      /* LISR art. 93, fr. XIV: 30 × UMA diaria */

  /* Prima vacacional mínima (LFT art. 80): 25% del salario de los días de vacaciones. */
  primaVacacionalMinima: 0.25,

  /* Prima de antigüedad (LFT art. 162): 12 días de salario por año de
     servicio. El salario que se usa para calcularla se topa a 2 veces
     el salario mínimo general diario cuando el salario del trabajador
     lo excede. */
  diasPrimaAntiguedadPorAnio: 12,
  primaAntiguedadToleMultiploSM: 2,

  /* Indemnización constitucional (LFT art. 48): tres meses de salario.
     Los 20 días por año son un concepto distinto y no automático
     (p. ej., arts. 49 y 50, fr. II, en relaciones por tiempo indeterminado). */
  diasIndemnizacionConstitucional: 90,
  diasPorAnioDespidoInjustificado: 20,

  /* Exención de ISR para prima de antigüedad, indemnizaciones y otros
     pagos por separación (LISR art. 93, fr. XIII): 90 veces la UMA
     diaria por cada año de servicio. */
  umaExentaPorAnioSeparacion: 90,

  /* -----------------------------------------------------------------------
     Deducciones personales — declaración anual (LISR art. 151).
     ----------------------------------------------------------------------- */
  deduccionesPersonales: {
    /* Tope de la "canasta general" (médicos, dentales, hospitalarios,
       seguros de gastos médicos, funerarios, transporte escolar
       obligatorio, intereses reales hipotecarios): el MENOR entre... */
    topeUMAsAnuales: 5,
    topePorcentajeIngreso: 0.15,
    /* Donativos: tope independiente, no compite por la canasta general. */
    donativosPorcentajeIngreso: 0.07,
    /* Aportaciones voluntarias de retiro (Afore/PPR, art. 151-V): tope
       independiente, el menor entre estas dos referencias. */
    aportacionesRetiroPorcentajeIngreso: 0.10,
    aportacionesRetiroTopeUMAsAnuales: 5
  },

  /* Colegiaturas (estímulo del Decreto presidencial, no del art. 151):
     tope anual POR ESTUDIANTE según su nivel, independiente de la
     canasta general de deducciones. Montos fijos desde 2011. */
  colegiaturas: {
    preescolar: 14200,
    primaria: 12900,
    secundaria: 19900,
    profesionalTecnico: 17100,
    bachillerato: 24500
  },

  /* -----------------------------------------------------------------------
     RESICO — Régimen Simplificado de Confianza, personas físicas
     (LISR art. 113-E, Anexo 8 RMF 2026, DOF 28/12/2025). Sin cambios
     respecto a 2025. A diferencia de la tarifa de sueldos, aquí la tasa
     es FIJA sobre el 100% del ingreso del renglón (no es marginal).
     Filas: [límite inferior, límite superior, tasa %]
     ----------------------------------------------------------------------- */
  resicoMensual: [
    [0.01,      25000,     1.00],
    [25000.01,  50000,     1.10],
    [50000.01,  83333.33,  1.50],
    [83333.34,  208333.33, 2.00],
    [208333.34, 291666.67, 2.50]
  ],
  resicoTopeAnual: 3500000,          /* límite de ingresos para permanecer en RESICO */
  resicoRetencionISR: 0.0125,        /* retención que aplica una persona moral al pagarte (1.25%) */

  /* Subsidio para el empleo 2026 (esquema mensual vigente desde 01/05/2024).
     Monto fijo mensual (feb–dic; enero tuvo cuota transitoria de $536.21)
     aplicable cuando el ingreso mensual gravable no rebasa el tope.
     Monto = 15.02% de la UMA mensual. */
  subsidioEmpleo: {
    montoMensual: 535.65,
    ingresoTopeMensual: 11492.66
  },

  /* IVA aplicable a intereses de créditos al consumo. */
  iva: 0.16,

  /* -----------------------------------------------------------------------
     TARIFA ISR — Art. 96 LISR, ejercicio 2026 (Anexo 8 RMF, DOF 28/12/2025).
     Filas: [límite inferior, límite superior, cuota fija, % sobre excedente]
     La tarifa de 2024–2025 se actualizó por inflación acumulada (factor
     ~1.1321); los porcentajes marginales no cambiaron.
     ----------------------------------------------------------------------- */
  tarifaMensual: [
    [0.01,       844.59,    0,         1.92],
    [844.60,     7168.51,   16.22,     6.40],
    [7168.52,    12598.02,  420.95,    10.88],
    [12598.03,   14644.64,  1011.68,   16.00],
    [14644.65,   17533.64,  1339.14,   17.92],
    [17533.65,   35362.83,  1856.84,   21.36],
    [35362.84,   55736.68,  5665.16,   23.52],
    [55736.69,   106410.50, 10457.09,  30.00],
    [106410.51,  141880.66, 25659.23,  32.00],
    [141880.67,  425641.99, 37009.69,  34.00],
    [425642,     Infinity,  133488.54, 35.00]
  ],

  /* TARIFA ISR quincenal — Art. 96 LISR, ejercicio 2026. */
  tarifaQuincenal: [
    [0.01,       416.70,    0,         1.92],
    [416.71,     3537.15,   7.95,      6.40],
    [3537.16,    6216.15,   207.75,    10.88],
    [6216.16,    7225.95,   499.20,    16.00],
    [7225.96,    8651.40,   660.75,    17.92],
    [8651.41,    17448.75,  916.20,    21.36],
    [17448.76,   27501.60,  2795.25,   23.52],
    [27501.61,   52505.25,  5159.70,   30.00],
    [52505.26,   70006.95,  12660.75,  32.00],
    [70006.96,   210020.70, 18261.30,  34.00],
    [210020.71,  Infinity,  65866.05,  35.00]
  ]
};

/* TARIFA ISR anual 2026 — arts. 97 y 152 LISR.
   Anexo 8 RMF 2026, sección C.II (DOF 28/12/2025):
   https://dof.gob.mx/nota_detalle_popup.php?codigo=5777219
   Usar los importes publicados, no la tarifa mensual multiplicada por 12. */
DATOS_FISCALES.tarifaAnual = [
  [0.01,       10135.11,   0,          1.92],
  [10135.12,   86022.11,   194.59,     6.40],
  [86022.12,   151176.19,  5051.37,   10.88],
  [151176.20,  175735.66,  12140.13,  16.00],
  [175735.67,  210403.69,  16069.64,  17.92],
  [210403.70,  424353.97,  22282.14,  21.36],
  [424353.98,  668840.14,  67981.92,  23.52],
  [668840.15,  1276925.98, 125485.07, 30.00],
  [1276925.99, 1702567.97, 307910.81, 32.00],
  [1702567.98, 5107703.92, 444116.23, 34.00],
  [5107703.93, Infinity,   1601862.46,35.00]
];

/* =========================================================================
   FISCAL — utilidades de cálculo compartidas por las calculadoras.
   ========================================================================= */
const FISCAL = {

  /* ISR conforme a una tarifa ([li, ls, cuota, pct]). */
  isr(base, tarifa) {
    if (!Number.isFinite(base) || !(base > 0)) return 0;
    /* Las tarifas fijan tramos al centavo. Normalizamos la base de todos
       los periodos antes de elegir el tramo. */
    base = Math.round(base * 100) / 100;
    for (let i = 0; i < tarifa.length; i++) {
      const r = tarifa[i];
      if (base >= r[0] && base <= r[1]) {
        return r[2] + (base - r[0]) * (r[3] / 100);
      }
    }
    return 0;
  },

  /* Tarifa por nombre de periodo. */
  tarifa(periodo) {
    if (periodo === 'quincenal') return DATOS_FISCALES.tarifaQuincenal;
    if (periodo === 'anual') return DATOS_FISCALES.tarifaAnual;
    return DATOS_FISCALES.tarifaMensual;
  },

  /* Subsidio para el empleo del periodo (sólo mensual/quincenal). */
  subsidio(baseGravable, periodo) {
    const s = DATOS_FISCALES.subsidioEmpleo;
    if (!Number.isFinite(baseGravable) || baseGravable < 0) return 0;
    baseGravable = Math.round(baseGravable * 100) / 100;
    if (periodo === 'mensual' && baseGravable <= s.ingresoTopeMensual) {
      return s.montoMensual;
    }
    if (periodo === 'quincenal' && baseGravable <= s.ingresoTopeMensual / 2) {
      return s.montoMensual / 2;
    }
    return 0;
  },

  /* Cuota obrero del IMSS (mensual) estimada a partir de un SBC mensual.
     Cálculo simplificado; el SBC se topa a 25 UMA diarias.
     Ramas y % sobre SBC (cuota del trabajador):
       Enf. y mat. — excedente de 3 UMA (especie) .... 0.40%
       Enf. y mat. — prestaciones en dinero .......... 0.25%
       Gastos médicos pensionados .................... 0.375%
       Invalidez y vida ............................. 0.625%
       Cesantía en edad avanzada y vejez ............ 1.125% */
  imssMensual(sbcMensual) {
    const umaMes = DATOS_FISCALES.umaMensual;
    const topeMes = DATOS_FISCALES.umaDiaria * 25 * 30.4;
    const sbc = Math.min(Math.max(0, sbcMensual), topeMes);
    const excedente = Math.max(0, sbc - 3 * umaMes);
    return excedente * 0.004 + sbc * (0.0025 + 0.00375 + 0.00625 + 0.01125);
  },

  /* Factor de integración mínimo del salario base de cotización (LSS art. 27):
     1 + (15 días de aguinaldo + 12 días de vacaciones × 25% de prima) ÷ 365,
     con la tabla de "vacaciones dignas" (12 días el primer año, desde 2023). */
  factorIntegracionMinimo: 1.0493,

  /* Retención completa de un sueldo MENSUAL: ISR (con subsidio) + IMSS
     opcional. Único punto de cálculo — lo usan la calculadora de ISR y la
     tabla de referencia de sueldo neto, para que nunca se desalineen. */
  retencionMensual(bruto, conImss) {
    const isrCausado = this.isr(bruto, DATOS_FISCALES.tarifaMensual);
    const subsidio = this.subsidio(bruto, 'mensual');
    const isrRetener = Math.max(0, isrCausado - subsidio);
    /* Desde mayo de 2024 el subsidio solo se acredita contra el ISR: si es mayor,
       la diferencia no se entrega en efectivo (Decreto DOF 01/05/2024). */
    const imss = conImss ? this.imssMensual(bruto * this.factorIntegracionMinimo) : 0;
    const neto = bruto - isrRetener - imss;
    return { isrCausado, subsidio, isrRetener, imss, neto };
  },

  /* ISR de un pago extraordinario (aguinaldo, prima de antigüedad,
     indemnización, etc.) sobre su parte gravada, por el método de tasa
     efectiva incremental del art. 174 del Reglamento de la LISR:
     se suma el monto gravado al sueldo ordinario del mes, se calcula la
     diferencia de ISR y esa diferencia entre el monto gravado da la tasa. */
  isrPagoExtraordinario(sueldoMensualOrdinario, montoGravado) {
    if (!(montoGravado > 0)) return { tasa: 0, isr: 0 };
    const isrOrdinario = this.isr(sueldoMensualOrdinario, DATOS_FISCALES.tarifaMensual);
    const isrConExtra = this.isr(sueldoMensualOrdinario + montoGravado, DATOS_FISCALES.tarifaMensual);
    const tasa = (isrConExtra - isrOrdinario) / montoGravado;
    return { tasa, isr: montoGravado * tasa };
  },

  /* Días de vacaciones según la tabla del art. 76 LFT (reforma "vacaciones
     dignas", vigente desde 2023), para el año de servicio en curso
     (1 = primer año). */
  diasVacacionesLFT(anioDeServicio) {
    const n = Math.max(1, Math.floor(anioDeServicio));
    if (n <= 4) return 10 + 2 * n;           /* 1→12, 2→14, 3→16, 4→18 */
    return 20 + 2 * Math.floor((n - 5) / 5); /* 5-9→20, 10-14→22, 15-19→24... */
  },

  /* Tasa de ISR RESICO aplicable a un ingreso MENSUAL (fija, no marginal:
     se aplica al 100% del ingreso, no solo al excedente del renglón). */
  resicoTasa(ingresoMensual) {
    if (!Number.isFinite(ingresoMensual) || ingresoMensual < 0) return null;
    ingresoMensual = Math.round(ingresoMensual * 100) / 100;
    if (ingresoMensual === 0) return 0;
    const tabla = DATOS_FISCALES.resicoMensual;
    for (let i = 0; i < tabla.length; i++) {
      if (ingresoMensual >= tabla[i][0] && ingresoMensual <= tabla[i][1]) return tabla[i][2];
    }
    return null; /* No hay tasa en la tabla; no infiere elegibilidad fiscal. */
  }
};

if (typeof window !== 'undefined') {
  window.DATOS_FISCALES = DATOS_FISCALES;
  window.FISCAL = FISCAL;
}

/* Datos de transición fiscal por fecha y ejercicio.
   DATOS_FISCALES permanece como referencia histórica fija de 2026.
   Salario mínimo 2027: DOF 21/12/2026, https://dof.gob.mx/nota_detalle.php?codigo=5808309&fecha=21/12/2026
   LIF 2027 art. 24: https://dof.gob.mx/nota_detalle_popup.php?codigo=5803757
   LISR 113-E y F: https://sidof.segob.gob.mx/notas/docFuente/5803758
   Subsidio 2027: https://sidofqa.segob.gob.mx/notas/docFuente/5809124
   UMA: https://www.inegi.org.mx/temas/uma/ */

/* Anexo 8 RMF 2027, DOF edición vespertina 29/12/2026, nota 5809324.
   Secciones B.IV (15 días), B.V (mensual) y C.II (anual).
   Vigencia desde 01/01/2027. Tablas verificadas fila por fila; coinciden
   con 2026, pero se conservan como constantes propias del nuevo ejercicio. */
const TARIFAS_ISR_2027 = {
  fuente: 'https://dof.gob.mx/nota_detalle.php?codigo=5809324&fecha=29/12/2026',
  fechaPublicacion: '2026-12-29',
  vigenteDesde: '2027-01-01',
  mensual: [
    [0.01, 844.59, 0, 1.92],
    [844.6, 7168.51, 16.22, 6.4],
    [7168.52, 12598.02, 420.95, 10.88],
    [12598.03, 14644.64, 1011.68, 16],
    [14644.65, 17533.64, 1339.14, 17.92],
    [17533.65, 35362.83, 1856.84, 21.36],
    [35362.84, 55736.68, 5665.16, 23.52],
    [55736.69, 106410.5, 10457.09, 30],
    [106410.51, 141880.66, 25659.23, 32],
    [141880.67, 425641.99, 37009.69, 34],
    [425642, Infinity, 133488.54, 35]
  ],
  quincenal: [
    [0.01, 416.7, 0, 1.92],
    [416.71, 3537.15, 7.95, 6.4],
    [3537.16, 6216.15, 207.75, 10.88],
    [6216.16, 7225.95, 499.2, 16],
    [7225.96, 8651.4, 660.75, 17.92],
    [8651.41, 17448.75, 916.2, 21.36],
    [17448.76, 27501.6, 2795.25, 23.52],
    [27501.61, 52505.25, 5159.7, 30],
    [52505.26, 70006.95, 12660.75, 32],
    [70006.96, 210020.7, 18261.3, 34],
    [210020.71, Infinity, 65866.05, 35]
  ],
  anual: [
    [0.01, 10135.11, 0, 1.92],
    [10135.12, 86022.11, 194.59, 6.4],
    [86022.12, 151176.19, 5051.37, 10.88],
    [151176.2, 175735.66, 12140.13, 16],
    [175735.67, 210403.69, 16069.64, 17.92],
    [210403.7, 424353.97, 22282.14, 21.36],
    [424353.98, 668840.14, 67981.92, 23.52],
    [668840.15, 1276925.98, 125485.07, 30],
    [1276925.99, 1702567.97, 307910.81, 32],
    [1702567.98, 5107703.92, 444116.23, 34],
    [5107703.93, Infinity, 1601862.46, 35]
  ]
};

const FISCAL_EJERCICIO = {
  tarifaISR(anio, periodo) {
    if (anio === 2026 && ['mensual','quincenal','anual'].includes(periodo)) return FISCAL.tarifa(periodo);
    if (anio === 2027 && ['mensual','quincenal','anual'].includes(periodo)) return TARIFAS_ISR_2027[periodo];
    return null;
  },
  fechaPeriodo(anio, mes) {
    if (![2026,2027].includes(anio) || !Number.isInteger(mes) || mes < 1 || mes > 12) return null;
    return anio + '-' + String(mes).padStart(2,'0') + '-01';
  },
  mesPredeterminado(ahora = new Date()) { return Number(this.fechaCDMX(ahora).slice(5,7)); },
  subsidio2026(fecha, gravableMensual, dias = null) {
    if (fecha < '2026-01-01' || fecha >= '2027-01-01' || !Number.isFinite(gravableMensual) || gravableMensual < 0) return null;
    const mensual = fecha < '2026-02-01' ? 3439.46 * 0.1559 : 3566.22 * 0.1502;
    if (dias !== null && (!Number.isInteger(dias) || dias <= 0 || dias > 31)) return null;
    const factor = dias === null ? 1 : Math.min(1, dias / 30.4);
    return Math.round(gravableMensual * 100) / 100 <= 11492.66 ? Math.round(mensual * factor * 100) / 100 : 0;
  },
  subsidioPeriodo(fecha, gravableMensual, dias = null) {
    if (!fecha) return null;
    return fecha < '2027-01-01' ? this.subsidio2026(fecha, gravableMensual, dias) : this.subsidio2027(fecha, gravableMensual, dias);
  },
  imssMensual(sbc, uma) {
    if (!uma) return null;
    const tope = uma.diaria * 25 * 30.4;
    const base = Math.min(Math.max(0, sbc), tope);
    const excedente = Math.max(0, base - 3 * uma.mensual);
    return excedente * 0.004 + base * (0.0025 + 0.00375 + 0.00625 + 0.01125);
  },

  fechaCDMX(ahora = new Date()) {
    const p = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Mexico_City', year:'numeric', month:'2-digit', day:'2-digit'
    }).formatToParts(ahora);
    const get = (tipo) => p.find(x => x.type === tipo).value;
    return get('year') + '-' + get('month') + '-' + get('day');
  },
  anioPredeterminado(ahora = new Date()) {
    return this.fechaCDMX(ahora) >= '2027-01-01' ? 2027 : 2026;
  },
  retencionIntereses(anio) {
    return anio === 2026 ? DATOS_FISCALES.retencionIntereses : anio === 2027 ? 0.0068 : null;
  },
  resico(anio, periodo = 'mensual') {
    if (anio === 2026 && periodo === 'mensual') return { tope: 3500000, tabla: DATOS_FISCALES.resicoMensual };
    if (anio !== 2027) return null;
    if (periodo === 'mensual') return { tope: 5000000, tabla: [[0.01,25000,1],[25000.01,50000,1.1],[50000.01,83333.33,1.5],[83333.34,208333.33,2],[208333.34,5000000,2.5]] };
    if (periodo === 'anual') return { tope: 5000000, tabla: [[0.01,300000,1],[300000.01,600000,1.1],[600000.01,1000000,1.5],[1000000.01,2500000,2],[2500000.01,5000000,2.5]] };
    return null;
  },
  tasaResico(ingreso, anio, periodo = 'mensual') {
    const d = this.resico(anio, periodo);
    if (!d || !Number.isFinite(ingreso) || ingreso < 0) return null;
    const base = Math.round(ingreso * 100) / 100;
    if (base === 0) return 0;
    const fila = d.tabla.find(t => base >= t[0] && base <= t[1]);
    return fila ? fila[2] : null;
  },
  salarioMinimo(fecha, zona) {
    if (zona !== 'general' && zona !== 'frontera') return null;
    if (fecha >= '2026-01-01' && fecha < '2027-01-01') return zona === 'frontera' ? 440.87 : 315.04;
    if (fecha >= '2027-01-01' && fecha < '2028-01-01') return zona === 'frontera' ? 462.91 : 348.12;
    return null;
  },
  uma(fecha) {
    if (fecha >= '2026-01-01' && fecha < '2026-02-01') return {diaria:113.14,mensual:3439.46,anual:41273.52};
    if (fecha >= '2026-02-01' && fecha < '2027-02-01') return {diaria:117.31,mensual:3566.22,anual:42794.64};
    return null; // UMA 2027 pendiente de publicación, no extrapolar.
  },
  subsidio2027(fecha, gravableMensual, dias = null) {
    if (fecha < '2027-01-01' || fecha >= '2028-01-01' || !Number.isFinite(gravableMensual) || gravableMensual < 0) return null;
    const u = this.uma(fecha);
    if (!u) return null;
    const mensual = u.mensual * (fecha < '2027-02-01' ? 0.1782 : 0.1713);
    if (dias !== null && (!Number.isInteger(dias) || dias <= 0 || dias > 31)) return null;
    // Para periodos menores a un mes se usa la proporción por días, con tope mensual.
    const factor = dias === null ? 1 : Math.min(1, dias / 30.4);
    const base = Math.round(gravableMensual * 100) / 100;
    return base <= 12699.39 ? Math.round(mensual * factor * 100) / 100 : 0;
  }
};

if (typeof window !== 'undefined') window.FISCAL_EJERCICIO = FISCAL_EJERCICIO;
