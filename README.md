# FactuRD

**Eslogan:** *Tu facturación, más fácil.*

Aplicación móvil de facturación electrónica enfocada en República Dominicana, desarrollada como proyecto final de **Desarrollo de Aplicaciones Móviles (ITLA)**. Permite gestionar clientes, productos, emisión y consulta de comprobantes electrónicos conectándose a la API oficial de la asignatura.

---

## Tecnologías utilizadas

- **React Native** (`0.88.1`) + **React** (`19.3.0`)
- **Expo** (`~58.1.0`) y **Expo Router** (`~58.0.33`)
- **TypeScript** (`~6.0.3`, modo estricto)
- **Expo SecureStore** (`~58.0.3`) para almacenamiento seguro del token en dispositivos móviles
- **@expo/vector-icons** para iconografía consistente
- **ESLint** (`eslint-config-expo`) para control de calidad estático
- **API REST** (`https://factura.ia3x.com/apix`, documentada en Swagger)
- **Git & GitHub** + **Figma** (sistema visual)

---

## Requisitos previos

- **Node.js** LTS (v20 o superior recomendado) y **npm**
- **Git**
- Aplicación **Expo Go** en tu teléfono Android/iOS (o emulador Android Studio / simulador Xcode)
- Acceso al repositorio de GitHub y a la documentación Swagger de la API

---

## Instalación y configuración

1. Clona el repositorio y ubícate en la rama de integración `develop`:

   ```bash
   git clone <URL_DEL_REPOSITORIO>
   cd FactuRD
   git checkout develop
   ```

2. Instala las dependencias del proyecto:

   ```bash
   npm install
   ```

   > **Importante:** Si necesitas agregar un paquete compatible con Expo SDK 58, usa siempre `npx expo install <paquete>` (previa coordinación con el capitán).

3. Configura tus variables locales copiando `.env.example`:

   ```bash
   cp .env.example .env
   ```

   Revisa los valores en `.env` (nunca subas `.env` ni tokens reales a GitHub):

   ```env
   EXPO_PUBLIC_API_BASE_URL=https://factura.ia3x.com/apix
   EXPO_PUBLIC_API_TIMEOUT_MS=15000
   EXPO_PUBLIC_AUTH_HEADER_PREFIX=Bearer
   ```

   > **Nota:** Confirma en Swagger si el encabezado `Authorization` usa el prefijo `Bearer` o un formato distinto antes de autenticar.

---

## Ejecución y verificación

- Iniciar el servidor de desarrollo de Expo:

  ```bash
  npx expo start
  ```

- Verificar tipos de TypeScript:

  ```bash
  npx tsc --noEmit
  ```

- Ejecutar linter:

  ```bash
  npx expo lint
  ```

---

## Estructura de carpetas

```text
FactuRD/
├── assets/                     # Iconos, splash e imágenes
├── docs/
│   ├── GUIA_DE_DESARROLLO.md   # Guía paso a paso con ejemplos reales
│   └── INTEGRACION_DE_MODULOS.md # Reglas de integración, rutas y Git
├── src/
│   ├── app/                    # Rutas de Expo Router (solo wrappers hacia src/modules)
│   │   ├── (tabs)/             # Pestañas principales (Inicio, Catálogo, Emitir, Historial, Comunidad)
│   │   ├── _layout.tsx         # Layout raíz (monta RootNavigator)
│   │   ├── account.tsx         # Pantalla Stack: Perfil / Cuenta
│   │   ├── camera-notes.tsx    # Pantalla Stack: Cámara y notas
│   │   └── login.tsx           # Pantalla Stack: Inicio de sesión
│   ├── components/             # 8 componentes compartidos (solo modifica el capitán)
│   ├── config/                 # Variables de entorno y constantes de API
│   ├── hooks/                  # AuthContext y useAuth
│   ├── modules/                # Espacio independiente de cada integrante
│   │   ├── auth/               # Integrante 2 · Cuenta y autenticación
│   │   ├── camera-notes/       # Integrante 6 · Cámara y notas
│   │   ├── clients-products/   # Integrante 3 · Clientes y productos
│   │   ├── community/          # Integrante 7 · Comunidad y contenido
│   │   ├── dashboard/          # Capitán · Dashboard
│   │   ├── invoice-history/    # Integrante 5 · Historial de facturas
│   │   └── invoices/           # Integrante 4 · Emisión de facturas
│   ├── navigation/             # RootNavigator, TabsNavigator, ROUTES y helpers
│   ├── services/               # Cliente HTTP centralizado (api.ts), auth.ts y endpoints.ts
│   ├── theme/                  # tokens.ts (colors, spacing, radius, shadows) y typography.ts
│   ├── types/                  # Tipos compartidos globales
│   └── utils/                  # Formateadores y utilidades compartidas
├── .env.example
├── .gitignore
├── app.json
├── eslint.config.js
├── package.json
└── tsconfig.json
```

---

## Uso rápido del sistema compartido

### 1. Importar componentes y tema

```tsx
import { AppButton, AppCard, AppHeader, AppInput, Screen } from '@/components';
import { colors, spacing, typography } from '@/theme';
```

No inventes colores hexadecimales ni márgenes manuales en tus pantallas; utiliza siempre `colors`, `spacing`, `radius` y `typography` desde `@/theme`.

### 2. Consumir la API centralizada

```tsx
import { api, isApiClientError } from '@/services';

try {
  // Reemplaza la ruta solo después de confirmarla en Swagger
  const data = await api.get('/ruta-confirmada-en-swagger');
} catch (error) {
  if (isApiClientError(error)) {
    // error.status (401, 403, 404, 422, 429, 500), error.code, error.message
  }
}
```

> **Regla de oro:** No inventes endpoints, campos ni formatos de respuesta. Verifica todo primero en Swagger (`https://factura.ia3x.com/apix`).

### 3. Crear una pantalla y registrar una nueva ruta

1. Crea tu pantalla dentro de `src/modules/<tu-modulo>/screens/MiPantallaScreen.tsx` y expórtala en `src/modules/<tu-modulo>/index.ts`.
2. Si tu módulo necesita una nueva ruta en el Stack (adicional a su pantalla principal), solicita al capitán registrarla en `src/navigation/routes.ts`, `src/navigation/AppNavigator.tsx` y `src/app/<ruta>.tsx`.
3. Navega usando `navigateTo(ROUTES.NOMBRE_RUTA)` desde `@/navigation`.

Consulta las guías detalladas en:
- [docs/GUIA_DE_DESARROLLO.md](docs/GUIA_DE_DESARROLLO.md)
- [docs/INTEGRACION_DE_MODULOS.md](docs/INTEGRACION_DE_MODULOS.md)

---

## Flujo de trabajo en Git y GitHub

- **`main`**: Rama estable de entrega final (solo el capitán integra desde `develop`).
- **`develop`**: Rama de integración donde se unen los módulos mediante Pull Request.
- **`feature/<modulo>`**: Rama de trabajo individual creada desde `develop`.

### Comandos iniciales para el capitán (configurar repositorio remoto y rama `develop`)

Si el repositorio remoto aún no está enlazado:

```bash
git remote add origin <URL_DEL_REPOSITORIO_GITHUB>
git push -u origin main
git checkout -b develop
git push -u origin develop
```

### Flujo diario de cada integrante

```bash
# 1. Crear tu rama desde develop (solo la primera vez)
git checkout develop
git pull origin develop
git checkout -b feature/<tu-modulo>

# 2. Antes de trabajar cada día, sincroniza con develop
git pull origin develop

# 3. Realiza commits descriptivos
git add .
git commit -m "feat(<modulo>): descripción breve del cambio"

# 4. Sube tu rama y abre un Pull Request hacia develop
git push -u origin feature/<tu-modulo>
```

---

## Integrantes y módulos

| N.º | Rol | Módulo | Carpeta | Rama | Límite | Nombre / Matrícula |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Capitán | Arquitectura base + Dashboard | `src/modules/dashboard` | `feature/base-dashboard` | 4 dic | *(Completar)* |
| 2 | Integrante 2 | Cuenta y autenticación | `src/modules/auth` | `feature/auth` | 4 dic | *(Completar)* |
| 3 | Integrante 3 | Clientes y productos | `src/modules/clients-products` | `feature/clients-products` | 4 dic | *(Completar)* |
| 4 | Integrante 4 | Emisión de facturas | `src/modules/invoices` | `feature/invoices` | 5 dic | *(Completar)* |
| 5 | Integrante 5 | Historial de facturas | `src/modules/invoice-history` | `feature/invoice-history` | 5 dic | *(Completar)* |
| 6 | Integrante 6 | Cámara y notas | `src/modules/camera-notes` | `feature/camera-notes` | 5 dic | *(Completar)* |
| 7 | Integrante 7 | Comunidad y contenido | `src/modules/community` | `feature/community` | 5 dic | *(Completar)* |

---

## Enlaces de entrega (completar el 8 de diciembre)

| Recurso | Enlace |
| --- | --- |
| Repositorio GitHub | *(Pendiente)* |
| APK | *(Pendiente)* |
| Video demostrativo | *(Pendiente)* |
| Documento PDF | *(Pendiente)* |
