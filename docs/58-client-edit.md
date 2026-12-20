# 58 · Editar clientes

En el dashboard de Clientes, cada fila tiene **Editar**: abre el mismo formulario del alta
con los datos del cliente (nombre, empresa, correo, mercado, procedencia, fuente, link y
fecha de alta) y «Guardar cambios».

## Reglas

- **Fecha de alta**: si no se cambia el día, se conserva la hora original.
- **Mercado**:
  - Contrato aceptado → no se puede cambiar (precios y moneda cerrados). El reducer lo
    impide aunque llegue el cambio.
  - Resto → se puede, con aviso: la propuesta vuelve al primer paquete del nuevo mercado y
    **sin mejoras** (otra moneda, otros paquetes).
- Útil para completar procedencia y link de clientes dados de alta antes del dashboard.

## Archivos

- `src/admin/state/updateClient.ts` (acción `client/update`) + tests en `reducer.test.ts`.
- `src/admin/clients/ClientForm.tsx`: modo alta / edición (`initial`, `marketLocked`).
- `src/admin/clients/ClientTable.tsx`, `ClientsSection.tsx`: botón y estado de edición.
