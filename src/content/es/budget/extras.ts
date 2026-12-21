import type { Extra } from '../../budget-types.ts'

/**
 * Catálogo de mejoras. `suggested` es la tarifa cerrada publicada; el rango
 * (≈ −10/15 % para socios, ≈ +20/30 % para casos complejos) orienta la negociación.
 * México va ajustado al mercado local, no es conversión directa.
 */
export const extras: readonly Extra[] = [
  {
    id: 'agent',
    name: 'Agente adicional (otro proceso o canal)',
    billing: 'once',
    prices: { es: { min: 400, suggested: 450, max: 550 }, mx: { min: 5500, suggested: 6500, max: 8000 } },
    recurring: { es: { min: 12, suggested: 15, max: 20 }, mx: { min: 200, suggested: 250, max: 300 } },
  },
  {
    id: 'integration',
    name: 'Integración con CRM, ERP o facturación',
    note: 'En México incluye facturación CFDI.',
    billing: 'once',
    prices: { es: { min: 380, suggested: 450, max: 600 }, mx: { min: 6500, suggested: 7500, max: 9500 } },
  },
  {
    id: 'source',
    name: 'Nueva fuente de datos',
    billing: 'once',
    prices: { es: { min: 200, suggested: 250, max: 320 }, mx: { min: 3800, suggested: 4500, max: 5500 } },
  },
  {
    id: 'report',
    name: 'Nuevo formato de reporte',
    billing: 'once',
    prices: { es: { min: 120, suggested: 150, max: 200 }, mx: { min: 2000, suggested: 2500, max: 3200 } },
  },
  {
    id: 'training',
    name: 'Formación adicional (2 horas)',
    billing: 'once',
    prices: { es: { min: 100, suggested: 120, max: 150 }, mx: { min: 1500, suggested: 1800, max: 2200 } },
  },
  {
    id: 'brand',
    name: 'Marca o unidad de negocio adicional',
    billing: 'monthly',
    prices: { es: { min: 35, suggested: 40, max: 50 }, mx: { min: 590, suggested: 690, max: 850 } },
  },
  {
    id: 'user',
    name: 'Usuario adicional',
    billing: 'monthly',
    prices: { es: { min: 8, suggested: 10, max: 12 }, mx: { min: 120, suggested: 150, max: 190 } },
  },
  {
    id: 'conv-500',
    name: 'Paquete de expansión: +500 conversaciones de IA al mes',
    billing: 'monthly',
    prices: { es: { min: 25, suggested: 29, max: 35 }, mx: { min: 450, suggested: 490, max: 590 } },
  },
  {
    id: 'conv-1000',
    name: 'Paquete de expansión: +1.000 conversaciones de IA al mes',
    billing: 'monthly',
    prices: { es: { min: 42, suggested: 49, max: 59 }, mx: { min: 690, suggested: 790, max: 950 } },
  },
  {
    id: 'conv-2500',
    name: 'Paquete de expansión: +2.500 conversaciones de IA al mes',
    note: 'Más volumen: presupuesto a medida.',
    billing: 'monthly',
    prices: { es: { min: 89, suggested: 99, max: 119 }, mx: { min: 1390, suggested: 1590, max: 1890 } },
  },
  {
    id: 'hour',
    name: 'Hora de trabajo fuera de catálogo',
    billing: 'hourly',
    prices: { es: { min: 40, suggested: 45, max: 55 }, mx: { min: 550, suggested: 650, max: 800 } },
  },
  {
    id: 'custom',
    name: 'Escala a big data o desarrollo a medida',
    note: 'Se presupuesta aparte; el rango es solo orientativo.',
    billing: 'custom',
    prices: { es: { min: 3000, suggested: 5000, max: 12000 }, mx: { min: 55000, suggested: 90000, max: 220000 } },
  },
]
