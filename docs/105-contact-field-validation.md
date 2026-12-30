# 105 · Validación de campos del formulario en el navegador

Segundo paso del trabajo sobre el formulario:

1. Diseño (doc 104).
2. **Validaciones** (este paso).
3. Comprobación del dominio del email en la API.

## Antes

- Validaba el navegador con sus burbujas nativas: genéricas y distintas en
  cada navegador.
- Después, la API respondía con un aviso fijo por campo ("Escribe un email
  válido.").
- No decía qué faltaba ni cuánto quedaba.

## Ahora

- **Reglas propias** (`validation.ts`): los mismos límites y la misma
  expresión del email que la API. Un test compara las dos con varios casos
  para que no se desincronicen. `noValidate` en el formulario, así que no
  salen las burbujas nativas.
- **Avisos concretos** (`content.form.checks`):
  - "Este campo es obligatorio.";
  - "Mínimo 10 caracteres (llevas 4).";
  - "Falta la @…";
  - "Falta el dominio después de la @…";
  - "Revisa el email: tiene espacios…".
- **Cuándo se comprueba** (`useLiveValidation`):
  - al salir de cada campo;
  - si el campo ya tenía aviso, también mientras se corrige: desaparece en
    cuanto vale;
  - al enviar, todos los campos. Si alguno falla, no se llama a la API, se
    anuncia "Revisa los campos marcados." y el foco va al primero.
- **Erratas del email:** si el dominio se parece a uno frecuente (gmail,
  hotmail, outlook, yahoo, icloud… también `.es` y `.com.mx`), propone
  "¿Quisiste decir ana@gmail.com?". Es un botón que aplica la corrección. Usa
  distancia de edición ≤ 2, contando las letras traspuestas. Los dominios de
  empresa no se tocan.
- **Contador** en el mensaje (`4 / 2000`), oculto a lectores de pantalla: el
  aviso de mínimo ya da la cuenta.
- **Email:** `inputMode="email"` y sin corrector ortográfico.
- **Avisos de la API:** se siguen mostrando si la API rechaza un campo, y se
  ocultan en cuanto se edita ese campo.

## Fallo evitado (visto al probar)

- **Problema:** con el cursor en un campo, al pulsar "Escríbenos" el campo
  perdía el foco, salía su aviso, el botón bajaba y el clic se perdía.
- **Solución:** si la pulsación empieza en el botón de enviar (`pointerdown`,
  que llega antes que `blur` en todos los navegadores, también en Safari, que
  no enfoca botones), no se avisa al salir. El envío ya lo comprueba todo.
- **Test:** pulsa sin soltar y comprueba que no aparece el aviso. Se ha
  verificado que falla sin la protección.

## Comprobado

- Tests:
  - `validation.test`: reglas, coincidencia con la API y sugerencias;
  - `ContactForm.validation.test`: aviso al salir y su corrección, mínimos y
    contador, envío bloqueado con foco, sugerencia aplicada, y clic que no se
    pierde.
- Navegador:
  - sugerencia gmial → gmail;
  - aviso de mínimo con cuenta y contador;
  - clic directo en enviar: marca los tres campos y lleva el foco al nombre;
  - sin errores en la consola.
- Tipos, lint y 554 tests en verde.
