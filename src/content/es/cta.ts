import type { CtaContent } from '../types.ts'

export const cta: CtaContent = {
  eyebrow: 'Empecemos',
  title: '¿Hablamos de tu próximo paso tecnológico?',
  intro:
    'Una primera conversación de 30 minutos, sin coste. Sales con una idea clara de qué hacer primero y cuánto cuesta.',
  quick: {
    title: 'Cuéntanos tu proyecto',
    intro: 'Tres datos y te escribimos en menos de 24 horas laborables.',
    close: 'Cerrar',
    full: 'Prefiero el formulario completo',
  },
  form: {
    labels: { name: 'Nombre', email: 'Email', company: 'Empresa', message: '¿Qué te gustaría resolver?' },
    placeholders: {
      name: 'Tu nombre',
      email: 'tu@empresa.com',
      company: 'Opcional',
      message: 'Por ejemplo: responder WhatsApp fuera de horario, aparecer en Google en mi zona…',
    },
    services: { legend: '¿Qué te interesa? (opcional)' },
    market: { legend: '¿Dónde está tu negocio?', es: 'España', mx: 'México' },
    captcha: {
      label: 'Verificación anti-spam',
      note: 'Protegido por Cloudflare Turnstile.',
      failed: 'No se ha podido cargar la verificación. Recarga la página o escríbenos por email.',
    },
    honeypot: 'No rellenes este campo',
    submit: 'Enviar',
    sending: 'Enviando…',
    sent: { title: '¡Recibido!', text: 'Te escribimos pronto para agendar la conversación.' },
    invalid: 'Revisa los campos marcados.',
    fieldErrors: {
      name: 'Escribe tu nombre.',
      email: 'Escribe un email válido.',
      company: 'El nombre de la empresa es demasiado largo.',
      message: 'Cuéntanos un poco más (mínimo 10 caracteres).',
    },
    checks: {
      required: 'Este campo es obligatorio.',
      short: 'Mínimo {min} caracteres (llevas {count}).',
      long: 'Máximo {max} caracteres (llevas {count}).',
      noAt: 'Falta la @, por ejemplo: ana@empresa.com.',
      domain: 'Falta el dominio después de la @, por ejemplo: empresa.com.',
      format: 'Revisa el email: tiene espacios o algún carácter que no vale.',
      suggest: '¿Quisiste decir {email}?',
      counter: '{count} / {max}',
    },
    errors: {
      rate: 'Has enviado varios mensajes seguidos. Prueba de nuevo en unos minutos.',
      captcha: 'No hemos podido verificar el envío. Completa la verificación y vuelve a intentarlo.',
      generic: 'No hemos podido enviar el mensaje. Inténtalo de nuevo en un momento.',
    },
    privacy: 'Solo usamos tus datos para responderte. La verificación anti-spam la hace Cloudflare Turnstile, sin cookies de seguimiento.',
  },
}
