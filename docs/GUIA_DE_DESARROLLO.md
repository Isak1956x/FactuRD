# Guía de Desarrollo — FactuRD

Esta guía explica paso a paso cómo comenzar a trabajar en tu módulo sobre la arquitectura base de **FactuRD** sin interferir con el trabajo de los demás integrantes.

---

## 1. Preparación inicial en tu computadora

1. Clona el repositorio y cambia a `develop`:
   ```bash
   git clone <URL_DEL_REPOSITORIO>
   cd FactuRD
   git checkout develop
   git pull origin develop
   ```
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Crea tu archivo `.env` local (no se sube a Git):
   ```bash
   cp .env.example .env
   ```
4. Crea tu rama individual desde `develop`:
   - Integrante 2 (Auth): `git checkout -b feature/auth`
   - Integrante 3 (Clientes y productos): `git checkout -b feature/clients-products`
   - Integrante 4 (Emisión): `git checkout -b feature/invoices`
   - Integrante 5 (Historial): `git checkout -b feature/invoice-history`
   - Integrante 6 (Cámara y notas): `git checkout -b feature/camera-notes`
   - Integrante 7 (Comunidad): `git checkout -b feature/community`
5. Verifica que el proyecto arranque:
   ```bash
   npx expo start
   ```

---

## 2. Tu espacio de trabajo

Trabaja **exclusivamente** dentro de tu carpeta en `src/modules/<tu-modulo>/`:

```text
src/modules/<tu-modulo>/
├── components/   # Componentes propios de tu módulo
├── screens/      # Pantallas de tu módulo
├── types/        # Interfaces y tipos propios de tu módulo
├── services/     # (Opcional) Llamadas específicas que usan `api` de `@/services`
└── index.ts      # Exportaciones públicas del módulo
```

No modifiques archivos en `src/components/`, `src/theme/`, `src/services/api.ts`, `src/navigation/` ni `src/app/` sin coordinarlo primero con el capitán.

---

## 3. Cómo usar el sistema de diseño y componentes compartidos

Todos los módulos deben mantener la misma apariencia visual. Importa siempre desde `@/components` y `@/theme`:

```tsx
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  AppButton,
  AppCard,
  AppHeader,
  AppInput,
  EmptyState,
  ErrorMessage,
  Loading,
  Screen,
} from '@/components';
import { colors, spacing, typography } from '@/theme';

export function EjemploModuloScreen() {
  const [nombre, setNombre] = useState('');
  const [errorNombre, setErrorNombre] = useState<string | undefined>();
  const [isLoading, setIsLoading] = useState(false);

  const handleGuardar = () => {
    if (!nombre.trim()) {
      setErrorNombre('Este campo es obligatorio.');
      return;
    }
    setErrorNombre(undefined);
    setIsLoading(true);
    // Lógica de guardado...
    setIsLoading(false);
  };

  return (
    <Screen scrollable keyboardAvoiding>
      <AppHeader
        title="Título de pantalla"
        subtitle="Subtítulo descriptivo"
      />

      <AppCard style={styles.card}>
        <Text style={styles.sectionTitle}>Formulario</Text>

        <AppInput
          label="Nombre"
          placeholder="Ingresa el nombre"
          value={nombre}
          onChangeText={setNombre}
          error={errorNombre}
          isValid={nombre.trim().length >= 3}
        />

        <View style={styles.actions}>
          <AppButton
            title="Guardar"
            loading={isLoading}
            onPress={handleGuardar}
          />
        </View>
      </AppCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: spacing.md,
    gap: spacing.md,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.navy,
  },
  actions: {
    marginTop: spacing.sm,
  },
});
```

### Referencia rápida de tokens (`@/theme`)

- `colors.navy` (`#14213D`), `colors.primary` (`#2563EB`), `colors.accent` (`#0EA5A4`)
- `colors.background` (`#F4F7FB`), `colors.white` (`#FFFFFF`), `colors.text` (`#243247`), `colors.muted` (`#64748B`)
- `colors.success` (`#15803D`), `colors.warning` (`#B45309`), `colors.danger` (`#DC2626`)
- `spacing`: `xs` (4), `sm` (8), `md` (16), `lg` (24), `xl` (32)
- `radius`: `sm` (8), `md` (12), `lg` (18), `full` (999)

---

## 4. Cómo consumir la API sin duplicar código

Antes de escribir cualquier llamada HTTP, **consulta Swagger** (`https://factura.ia3x.com/apix`) para confirmar:
- Ruta exacta y método HTTP (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`)
- Encabezados requeridos (en Auth: formato exacto de `Authorization`)
- Nombres reales de campos en request y response
- Límites y códigos de error (especialmente `401`, `422` y `429`)

Luego crea un servicio dentro de tu módulo (`src/modules/<tu-modulo>/services/`) usando `api` de `@/services`:

```ts
import { api, isApiClientError } from '@/services';

export async function obtenerRecursoConfirmado() {
  try {
    // Reemplaza '/ruta-confirmada' con la ruta real vista en Swagger
    return await api.get('/ruta-confirmada');
  } catch (error) {
    if (isApiClientError(error)) {
      if (error.status === 429) {
        // Respetar el tiempo de espera indicado por el servidor
      }
      throw error;
    }
    throw error;
  }
}
```

### Reglas críticas de API
1. **No inventes endpoints ni propiedades.**
2. **No uses `fetch` directo ni `axios` por tu cuenta** en las pantallas: usa siempre `api` de `@/services`.
3. **No hagas reintentos automáticos** al emitir facturas.
4. **Nunca imprimas contraseñas ni tokens** con `console.log`.

---

## 5. Cómo usar el estado de autenticación (`useAuth`)

```tsx
import { useAuth } from '@/hooks';

const { isAuthenticated, user, signIn, signOut } = useAuth();
```

- **Integrante 2 (Auth):** Al confirmar el login en Swagger y recibir el token real, llama `await signIn(token, { email, name })`. El token se guarda automáticamente en **Expo SecureStore**.
- **Demás módulos:** Mientras Auth no esté conectado, puedes probar tus peticiones localmente sin subir tokens ni credenciales al repositorio.

---

## 6. Checklist por integrante antes de abrir un Pull Request

- [ ] Mi rama está actualizada con `develop` (`git pull origin develop`).
- [ ] `npx tsc --noEmit` pasa sin errores.
- [ ] `npx expo lint` pasa sin errores.
- [ ] Probé mi módulo en la app (caso exitoso, carga, error y estado vacío).
- [ ] Usé únicamente componentes y tokens de `@/components` y `@/theme`.
- [ ] Todos los endpoints y campos usados fueron confirmados en Swagger.
- [ ] No hay secretos, contraseñas, archivos `.env` ni `console.log` de tokens.
