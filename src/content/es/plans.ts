import type { PlansContent } from '../plans-types.ts'

/**
 * Planes públicos. Importes: budget/plans.ts (los mismos que el gestor de
 * presupuestos). Aquí solo el texto que ve el visitante.
 */
export const plans: PlansContent = {
  eyebrow: 'Planes',
  title: 'Sabes lo que pagas desde el primer día',
  intro:
    'Eliges un plan, lo pagas en 12 cuotas y sabes desde el primer día cuánto cuesta mantenerlo después. Precios sin IVA.',
  markets: {
    legend: 'Precios para',
    options: { es: { label: 'España', currency: '€' }, mx: { label: 'México', currency: 'MXN' } },
  },
  plans: {
    agent: {
      name: 'Agente básico con IA',
      summary: 'Un agente de IA que se encarga de un proceso: citas, cotizaciones, cobros, facturas o preguntas frecuentes.',
    },
    basic: {
      name: 'Paquete básico',
      summary: 'Tus datos reunidos en un panel y reportes que llegan solos, sin agente de IA.',
    },
    combo: {
      name: 'Combo agente + paquete',
      summary: 'El agente y el paquete juntos, por menos de lo que cuestan por separado.',
    },
  },
  comboIncludes: 'Todo lo del {agent} y del {basic}',
  comboBadge: 'Ahorras {amount}/mes',
  custom: {
    name: 'A medida',
    summary: 'Webs, software o integraciones que tu operación necesita y no caben en un plan.',
    price: 'Presupuesto cerrado',
    includes: [
      'Diagnóstico sin coste antes de presupuestar',
      'Precio cerrado por escrito: sin horas abiertas',
      'Entregas en sprints de 2 semanas',
    ],
    action: 'Pide presupuesto',
  },
  labels: {
    perMonth: '/mes',
    instalments: '{count} cuotas · o {amount} en un pago',
    maintenance: 'Desde el mes 13: {amount}/mes de mantenimiento',
    includes: 'Incluye',
    action: 'Lo quiero',
  },
  note: {
    es: 'Precios sin IVA (21 %). Mensajes de WhatsApp a tarifa de Meta.',
    mx: 'Precios sin IVA (16 %). Mensajes de WhatsApp a tarifa de Meta.',
  },
}
