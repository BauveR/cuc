/**
 * Pago por adelantado. El paquete ya trae su pago único (~9 % menos que 12 cuotas);
 * este descuento se aplica a lo demás que se prepague: mejoras mensuales del año 1
 * y, si se elige, el año 2 (mantenimiento y mejoras mensuales). Editable por propuesta.
 */
export const prepay = {
  defaultDiscount: 0.09,
  maxDiscount: 0.3,
  discount: 'Descuento por pago adelantado',
  discountHint: 'Aplica a mejoras mensuales y al año 2 prepagados. El paquete usa su propio pago único.',
  yearTwo: 'Prepagar el año 2: mantenimiento y mejoras mensuales, meses 13–24',
  saving: 'Ahorro total por pagar por adelantado',
  rows: {
    yearTwo: 'Año 2 por adelantado (meses 13–24)',
    /** Con el año 2 prepagado el primer cobro supera al año 1: se dice qué suma. */
    dueNowWithYearTwo: 'Primer cobro (año 1 + año 2)',
  },
  kinds: {
    prepaid: '12 meses por adelantado',
    yearTwo: 'Mantenimiento y mejoras mensuales, meses 13–24',
  },
  yearTwoConcept: 'Mantenimiento y mejoras mensuales del año 2',
} as const
