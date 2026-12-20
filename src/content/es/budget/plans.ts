import type { Plan } from '../../budget-types.ts'

const basicScope = [
  'Diagnóstico inicial y puesta en marcha',
  'Panel y reportes automáticos',
  'Una sesión de formación',
  'Soporte durante los 12 meses',
  '1 marca o unidad de negocio, hasta 3 fuentes de datos y 3 usuarios',
]

const agentScope = [
  'Un proceso y un canal: web, correo o WhatsApp',
  'Plantilla a elegir: preguntas frecuentes, citas, cotizaciones, cobranza o captura de facturas',
  'Hasta 1.500 conversaciones de IA al mes; por encima, a coste',
  'Mensajes de WhatsApp a cargo del cliente, a tarifa de Meta',
]

/** Orden = escalera de venta dentro de cada mercado. */
export const plans: readonly Plan[] = [
  {
    id: 'es-basic',
    market: 'es',
    name: 'Paquete básico',
    summary: 'El único paquete en España, pensado para pymes.',
    monthly: 109,
    upfront: 1190,
    maintenance: 25,
    includes: basicScope,
  },
  {
    id: 'mx-agent',
    market: 'mx',
    name: 'Agente básico con IA',
    summary: 'Puerta de entrada: un agente para un proceso.',
    monthly: 990,
    upfront: 10890,
    maintenance: 250,
    includes: agentScope,
  },
  {
    id: 'mx-basic',
    market: 'mx',
    name: 'Paquete básico',
    summary: 'Lo mismo que en España, con precio local.',
    monthly: 2390,
    upfront: 25990,
    maintenance: 550,
    includes: basicScope,
  },
  {
    id: 'mx-combo',
    market: 'mx',
    name: 'Combo agente + paquete',
    summary: '390 MXN al mes menos que contratar los dos por separado.',
    monthly: 2990,
    upfront: 32690,
    maintenance: 690,
    includes: ['Agente básico con IA', 'Paquete básico completo', ...basicScope.slice(4)],
  },
]
