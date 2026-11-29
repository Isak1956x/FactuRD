# Integración de Módulos — FactuRD

Este documento define las fronteras de código, las reglas de navegación y el proceso de integración para que los 7 integrantes trabajen en paralelo con el menor número posible de conflictos en Git.

---

## 1. Propiedad de carpetas (quién modifica qué)

| Carpeta / Archivo | Responsable | Regla |
| --- | --- | --- |
| `src/components/` | Capitán | Componentes globales compartidos. No modificar sin aprobación. |
| `src/theme/` | Capitán | Tokens de color, espaciado, radios y tipografía. No modificar sin aprobación. |
| `src/services/api.ts`, `auth.ts`, `endpoints.ts` | Capitán | Cliente HTTP centralizado y gestión de token. Coordinar cualquier cambio. |
| `src/navigation/` y `src/app/` | Capitán | Rutas y navegadores globales. Coordinar para registrar nuevas pantallas. |
| `src/hooks/AuthContext.tsx` | Capitán + Auth | Integrante 2 coordina el guard de sesión al finalizar login. |
| `src/modules/dashboard/` | Capitán | Pantalla principal Dashboard. |
| `src/modules/auth/` | Integrante 2 | Cuenta, login, cierre de sesión y protección de rutas. |
| `src/modules/clients-products/` | Integrante 3 | CRUD de clientes y productos. |
| `src/modules/invoices/` | Integrante 4 | Emisión de facturas y consulta de estado. |
| `src/modules/invoice-history/` | Integrante 5 | Historial, filtros y detalle de comprobantes. |
| `src/modules/camera-notes/` | Integrante 6 | Cámara, permisos, adjuntos y notas. |
| `src/modules/community/` | Integrante 7 | Noticias, contenido y comunidad según alcance aprobado. |
| `src/utils/` | Todos (con aviso) | Solo funciones pequeñas reutilizables; avisar al equipo antes de agregar. |

---

## 2. Cómo está conectada la navegación (Expo Router)

La aplicación utiliza **Expo Router** (`src/app/`) manteniendo las pantallas reales dentro de `src/modules/`:

1. **Pestañas principales (`src/app/(tabs)/`):**
   - `/` → `src/app/(tabs)/index.tsx` → `DashboardScreen`
   - `/clients-products` → `src/app/(tabs)/clients-products.tsx` → `ClientsProductsScreen`
   - `/invoices` → `src/app/(tabs)/invoices.tsx` → `InvoicesScreen`
   - `/invoice-history` → `src/app/(tabs)/invoice-history.tsx` → `InvoiceHistoryScreen`
   - `/community` → `src/app/(tabs)/community.tsx` → `CommunityScreen`
2. **Pantallas en Stack (`src/app/`):**
   - `/camera-notes` → `src/app/camera-notes.tsx` → `CameraNotesScreen`
   - `/account` → `src/app/account.tsx` → `AccountScreen`
   - `/login` → `src/app/login.tsx` → `LoginScreen`

### Cómo navegar entre módulos

Usa siempre `navigateTo` y `ROUTES` desde `@/navigation`:

```tsx
import { navigateTo, ROUTES } from '@/navigation';

navigateTo(ROUTES.INVOICES);
```

### Cómo agregar una pantalla secundaria nueva en tu módulo

Ejemplo: si **Historial de facturas** necesita una pantalla de detalle (`/invoice-detail`) o **Clientes y productos** necesita un formulario en pantalla completa (`/client-form`):

1. Crea la pantalla dentro de tu módulo:
   `src/modules/invoice-history/screens/InvoiceDetailScreen.tsx`
2. Expórtala en `src/modules/invoice-history/index.ts`.
3. Coordina con el capitán (o agrega siguiendo el mismo patrón en tu PR):
   - Crear el wrapper de 2 líneas en `src/app/invoice-detail.tsx`:
     ```tsx
     import { InvoiceDetailScreen } from '@/modules/invoice-history';

     export default InvoiceDetailScreen;
     ```
   - Registrar `<Stack.Screen name="invoice-detail" options={{ headerShown: false }} />` en `src/navigation/AppNavigator.tsx`.
   - Agregar la constante en `src/navigation/routes.ts`.

---

## 3. Dependencias entre módulos (coordinación clave)

- **Todos los módulos** dependen de la base del capitán y de **Auth** (token en `SecureStore` vía `api.ts`).
- **Emisión de facturas** depende de **Clientes y productos** para seleccionar cliente y artículos reales.
- **Historial de facturas** depende del formato y estados reales generados por **Emisión de facturas**.
- **Cámara y notas** debe coordinar con el **Capitán** el alcance de notas y, si adjunta imágenes a facturas, con **Emisión de facturas**.

---

## 4. Cómo evitar conflictos en Git

1. Mantén tus cambios dentro de `src/modules/<tu-modulo>/`.
2. Antes de comenzar a programar y antes de abrir tu PR, actualiza tu rama desde `develop`:
   ```bash
   git fetch origin
   git merge origin/develop
   ```
3. Si necesitas un cambio en `src/components/`, `src/theme/`, `src/services/` o `package.json`, solicita revisión al capitán para que se integre en `develop` de forma ordenada.
4. Nunca hagas `git push` directo a `main` ni a `develop`.

---

## 5. Formato de commits y Pull Requests

### Ejemplos de commits recomendados
- `feat(auth): conectar inicio de sesión con endpoint de Swagger`
- `feat(clients-products): agregar formulario de registro de clientes`
- `feat(invoices): implementar emisión y consulta de estado`
- `fix(invoice-history): corregir colores de estado pendiente y rechazado`

### Qué debe incluir la descripción de tu Pull Request hacia `develop`
1. Resumen de qué hiciste en tu módulo.
2. Endpoints de Swagger verificados y utilizados.
3. Cómo probar el flujo paso a paso en Expo.
4. Captura o confirmación de pruebas (`caso exitoso`, `carga`, `error`, `estado vacío`).
5. Confirmación de que `npx tsc --noEmit` y `npx expo lint` pasan sin errores.
