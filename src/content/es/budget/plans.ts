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

/** España: límite firme de conversaciones, también en mantenimiento. */
const esAgentScope = [
  ...agentScope.slice(0, 2),
  'Límite de 1.000 conversaciones de IA al mes, también durante el mantenimiento',
  'Por encima del límite, paquetes de expansión de 500, 1.000 o 2.500 conversaciones',
  ...agentScope.slice(3),
]

/** Orden = escalera de venta dentro de cada mercado. */
export const plans: readonly Plan[] = [
  {
    id: 'es-basic',
    market: 'es',
    name: 'Paquete básico',
    summary: 'Datos y reportes para pymes, sin agente de IA.',
    monthly: 109,
    upfront: 1190,
    maintenance: 25,
    includes: basicScope,
  },
  {
    id: 'es-agent',
    market: 'es',
    name: 'Agente básico con IA',
    summary: 'Un agente para un proceso; el mantenimiento incluye la IA.',
    monthly: 89,
    upfront: 979,
    maintenance: 50,
    includes: esAgentScope,
  },
  {
    id: 'es-combo',
    market: 'es',
    name: 'Combo agente + paquete',
    summary: '19 € al mes menos que contratar los dos por separado.',
    monthly: 179,
    upfront: 1949,
    maintenance: 69,
    includes: [],
    bundle: [
      { name: 'Agente básico con IA', includes: esAgentScope },
      { name: 'Paquete básico', includes: basicScope },
    ],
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
    includes: [],
    bundle: [
      { name: 'Agente básico con IA', includes: agentScope },
      { name: 'Paquete básico', includes: basicScope },
    ],
  },
]
