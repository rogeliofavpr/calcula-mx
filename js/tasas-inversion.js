/* =========================================================================
   CalculaMX · TASAS DE INVERSIÓN — referencia para la calculadora de rendimientos
   -------------------------------------------------------------------------
   ⚠️  CAMBIAN SEGUIDO: revisar cada 1–2 semanas (CETES, cada martes).

   Fuentes:
     · CETES ....... Rendimientos de la subasta primaria de Banxico.
     · Nu y apps ... Sitios y fichas de las instituciones.
     · Enlaces y supuestos de la comparación: /rendimientos.

   Cada opción:
     tipo: 'vista'  → el rendimiento se paga y capitaliza cada día.
           'plazo'  → se paga al vencer el plazo y se reinvierte.
     base: días del año que usa la institución (CETES 360; las demás 365).
     tramos: tasa anual por rango de saldo; el último va sin tope.
   ========================================================================= */

const TASAS_INVERSION = {
  inflacionEsperada: 4.0, /* % anual; implícita en la GAT real que publica Nu */

  opciones: [
    { id: 'cetes28', grupo: 'CETES (Gobierno de México)', nombre: 'CETES 28 días', tipo: 'plazo', plazoDias: 28, base: 360,
      tramos: [{ tasa: 6.50 }],
      liquidez: 'Cada 28 días', proteccion: 'Gobierno Federal',
      condicion: 'Subasta del 29 de diciembre de 2026, plazo efectivo de 28 días. En cetesdirecto.com desde $100. Al vencer se reinvierte.' },
    { id: 'cetes91', grupo: 'CETES (Gobierno de México)', nombre: 'CETES 91 días', tipo: 'plazo', plazoDias: 91, base: 360,
      tramos: [{ tasa: 6.56 }],
      liquidez: 'Cada 91 días', proteccion: 'Gobierno Federal',
      condicion: 'Subasta del 29 de diciembre de 2026, plazo efectivo de 91 días. En cetesdirecto.com desde $100.' },
    { id: 'cetes182', grupo: 'CETES (Gobierno de México)', nombre: 'CETES 182 días', tipo: 'plazo', plazoDias: 182, base: 360,
      tramos: [{ tasa: 6.70 }],
      liquidez: 'Cada 182 días', proteccion: 'Gobierno Federal',
      condicion: 'Subasta del 22 de diciembre de 2026, plazo efectivo de 182 días. En cetesdirecto.com desde $100.' },
    { id: 'cetes364', grupo: 'CETES (Gobierno de México)', nombre: 'CETES 364 días', tipo: 'plazo', plazoDias: 364, base: 360,
      tramos: [{ tasa: 6.88 }],
      liquidez: 'Cada 364 días', proteccion: 'Gobierno Federal',
      condicion: 'Subasta del 8 de diciembre de 2026, plazo efectivo de 364 días. En cetesdirecto.com desde $100. La tasa de subasta es una referencia, no una cotización futura.' },

    { id: 'nu247', grupo: 'Nu', nombre: 'Nu · Cajita 24/7', tipo: 'vista', base: 365,
      tramos: [{ tasa: 6.25 }],
      liquidez: 'Inmediata', proteccion: 'IPAB (400 mil UDIs)',
      vigenteHasta: '2027-02-18',
      condicion: 'Desde $0.01. Tasa preferencial publicada del 31 de diciembre de 2026 al 18 de febrero de 2027. Confirma tasa vigente en tu app.' },
    { id: 'nuturbo', grupo: 'Nu', nombre: 'Nu · Cajita Turbo', tipo: 'vista', base: 365,
      tramos: [{ hasta: 25000, tasa: 13.00 }, { tasa: 6.25 }],
      liquidez: 'Inmediata', proteccion: 'IPAB (400 mil UDIs)',
      vigenteHasta: '2027-02-18',
      condicion: '13 % hasta $25,000 de depósitos con Cajita Turbo activa y una compra elegible superior a $1 con tarjeta Nu cada 30 días. Vigencia publicada por Nu del 31 de diciembre de 2026 al 18 de febrero de 2027 o hasta que termine la promoción. Confirma elegibilidad y condiciones en tu app. El excedente se simula en la Cajita 24/7.' },
    { id: 'nu7', grupo: 'Nu', nombre: 'Nu · Ahorro congelado 7 días', tipo: 'plazo', plazoDias: 7, base: 365,
      tramos: [{ tasa: 6.30 }],
      liquidez: 'Cada 7 días', proteccion: 'IPAB (400 mil UDIs)',
      vigenteHasta: '2027-02-18',
      condicion: 'Desde $50. Tasa para contrataciones del 31 de diciembre de 2026 al 18 de febrero de 2027.' },
    { id: 'nu28', grupo: 'Nu', nombre: 'Nu · Ahorro congelado 28 días', tipo: 'plazo', plazoDias: 28, base: 365,
      tramos: [{ tasa: 6.35 }],
      liquidez: 'Cada 28 días', proteccion: 'IPAB (400 mil UDIs)',
      vigenteHasta: '2027-02-18',
      condicion: 'Desde $50. Tasa para contrataciones del 31 de diciembre de 2026 al 18 de febrero de 2027.' },
    { id: 'nu90', grupo: 'Nu', nombre: 'Nu · Ahorro congelado 90 días', tipo: 'plazo', plazoDias: 90, base: 365,
      tramos: [{ tasa: 6.45 }],
      liquidez: 'Cada 90 días', proteccion: 'IPAB (400 mil UDIs)',
      vigenteHasta: '2027-02-18',
      condicion: 'Desde $50. Tasa para contrataciones del 31 de diciembre de 2026 al 18 de febrero de 2027.' },
    { id: 'nu180', grupo: 'Nu', nombre: 'Nu · Ahorro congelado 180 días', tipo: 'plazo', plazoDias: 180, base: 365,
      tramos: [{ tasa: 6.55 }],
      liquidez: 'Cada 180 días', proteccion: 'IPAB (400 mil UDIs)',
      vigenteHasta: '2027-02-18',
      condicion: 'Desde $50. Tasa para contrataciones del 31 de diciembre de 2026 al 18 de febrero de 2027.' },

    { id: 'mercadopago', grupo: 'Otras apps', nombre: 'Mercado Pago', tipo: 'vista', base: 365,
      tramos: [{ hasta: 25000, tasa: 12.00 }, { tasa: 0 }],
      liquidez: 'Inmediata', proteccion: 'Revisa en la app',
      condicion: 'Escenario ilustrativo: hasta 12 % en saldo disponible si cumples el reto de tu cuenta. Solo se simulan los primeros $25,000; confirma en tu app el límite, los requisitos y qué tasa aplica al excedente. No se simulan los Apartados de Meli+.' },
    { id: 'openbank', grupo: 'Otras apps', nombre: 'Openbank · Cuenta Open', tipo: 'vista', base: 365,
      tramos: [{ hasta: 1000000, tasa: 6.40 }, { tasa: 6.25 }],
      promocionTramos: [{ hasta: 30000, tasa: 13.00 }, { hasta: 1000000, tasa: 6.40 }, { tasa: 6.25 }],
      liquidez: 'Inmediata', proteccion: 'IPAB (400 mil UDIs)',
      condicion: 'Escenario ordinario: 6.40 % hasta $1 millón y 6.25 % en el excedente. Solo en Apartados Open.',
      condicionPromocion: 'Escenario promocional: 13 % hasta $30,000 con una operación elegible cada mes (compra, pago de servicio o recarga); 6.40 % hasta $1 millón y 6.25 % en el excedente. Se simula la tasa constante, no hay garantía de vigencia futura. Solo en Apartados Open.' },
    { id: 'didi', grupo: 'Otras apps', nombre: 'DiDi Cuenta', tipo: 'vista', base: 365,
      tramos: [{ hasta: 10000, tasa: 15.00 }, { tasa: 7.00 }],
      liquidez: 'Inmediata', proteccion: 'Prosofipo (25 mil UDIs)',
      condicion: '15 % hasta $10,000 y 7 % lo demás, sin membresía.' },
    { id: 'klar', grupo: 'Otras apps', nombre: 'Klar · Inversión flexible', tipo: 'vista', base: 365,
      tramos: [{ tasa: 6.00 }],
      liquidez: 'Inmediata', proteccion: 'Prosofipo (25 mil UDIs)',
      condicion: 'Se simula la tasa Light de 6 %. Klar publica 8 % para Plus y Platino; confirma tu segmento en la app.' }
  ]
};

if (typeof window !== 'undefined') window.TASAS_INVERSION = TASAS_INVERSION;
