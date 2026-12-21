/**
 * Contratos en curso y ampliaciones. Reglas acordadas el 20-12-2026:
 * la mejora mensual se cobra desde la siguiente cuota y termina con el contrato (mes 12);
 * con menos de 2 cuotas restantes empieza en el mes 13; el pago único puede repartirse
 * si quedan 3 cuotas o más; cada ampliación tiene 30 días de garantía; sin devoluciones.
 */
export const contract = {
  rules: { guaranteeDays: 30, minProrateCuotas: 2, minSpreadCuotas: 3, year: 12, horizon: 24 },
  title: 'Contrato',
  start: 'Inicio del contrato',
  startHint: 'Se fija al aceptar la propuesta. La cuota 1 se cobra este día.',
  needsStart: 'Indica la fecha de inicio para poder registrar ampliaciones.',
  month: 'Mes en curso',
  of: 'de',
  maintenancePhase: 'Fase de mantenimiento',
  locked: 'Propuesta aceptada: el contrato original no se modifica. Los cambios se registran como ampliaciones.',
  amendments: 'Ampliaciones',
  composer: 'Nueva ampliación',
  date: 'Fecha de activación',
  spread: 'Repartir los pagos únicos entre las cuotas que quedan',
  spreadUnavailable: 'Solo con 12 cuotas y si quedan 3 o más.',
  register: 'Registrar ampliación',
  empty: 'Sin ampliaciones.',
  preview: {
    activation: 'Cobro al activar',
    perCuota: 'Más por cuota, cuotas {from}–12',
    spread: 'Pago único repartido, cuotas {from}–12',
    fromMonth13: 'Más al mes desde el mes 13',
    yearTwoPrepaid: 'Año 2 prepagado: se cobra por adelantado',
    startsAt13: 'Quedan menos de 2 cuotas: la mejora mensual empieza en el mes 13.',
  },
  status: { guarantee: 'En garantía hasta {date}', active: 'Activa', cancelled: 'Cancelada el {date}', void: 'Anulada en garantía' },
  cancel: 'Cancelar',
  remove: 'Borrar registro',
  annex: 'Ver anexo',
  schedule: 'Calendario de cobros',
  scheduleCols: { n: 'Cuota', date: 'Fecha', base: 'Sin IVA', total: 'Con IVA' },
  after: 'Desde el mes 25, cada mes',
  annexDoc: {
    kicker: 'Anexo de ampliación',
    reference: 'Referencia',
    contractStart: 'Contrato desde',
    activation: 'Activación',
    monthOf: 'mes {k} del contrato',
    lines: 'Mejoras añadidas',
    charges: 'Importes de la ampliación',
    conditions: [
      'El contrato original no cambia: precios y fechas se mantienen.',
      'Las mejoras mensuales terminan con las 12 cuotas y luego se suman al mantenimiento.',
      'Precios fijos hasta el mes 12 del contrato.',
      'Garantía de 30 días: si la ampliación no funciona como se acordó, puede cancelarse sin coste.',
      'Pasada la garantía, una mejora mensual deja de cobrarse en la siguiente cuota; lo ya pagado no se devuelve.',
    ],
  },
} as const
