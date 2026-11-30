# AGENTS.md — FullSport · Frontend

Instrucciones para agentes de IA que trabajen en este repositorio.

## Visión general

Tienda online de ropa y elementos deportivos (proyecto final del curso Full Stack de RollingCode School · Equipo 2). Frontend en React + Vite + TypeScript que consume una API Express/MongoDB (repo hermano `FullSport-backend`, ubicado un nivel arriba).

Todo el código, la UI y los comentarios están en **español**. Mantené ese idioma en textos de usuario, nombres de identificadores, comentarios y mensajes de commit.

## Comandos

| Comando | Qué hace |
|---|---|
| `pnpm install` | Instala dependencias (usar pnpm, no npm ni yarn) |
| `pnpm run dev` | Levanta Vite en modo desarrollo |
| `pnpm run build` | Compila: `tsc -b && vite build` (el chequeo de tipos real vive acá) |
| `pnpm run lint` | Lint con oxlint |
| `pnpm run preview` | Sirve el build de producción localmente |

Setup inicial:

1. Copiar `.env.example` como `.env` y completar `VITE_API_FULLSPORT` (en local: `http://localhost:3000/api`).
2. `pnpm install`
3. `pnpm run dev`

**No hay tests ni formateador configurado.** La verificación mínima de cualquier cambio es `pnpm run lint` + `pnpm run build`.

## Stack

- React 19 + Vite 8 + TypeScript (~7.0)
- Tailwind CSS v4 vía plugin `@tailwindcss/vite` (sin archivo de configuración JS; los tokens viven en `src/index.css` con `@theme`)
- React Router v8 — importar desde `"react-router"` (no existe `react-router-dom`)
- React Hook Form para formularios
- SweetAlert2 para alertas/modales
- React Icons (prefijo `Fi*` de Feather)
- Gestor de paquetes: **pnpm** · Lint: **oxlint**
- Deploy: Netlify (`netlify.toml`)

## Mapa de carpetas

```text
src/
├── App.tsx                  # Rutas, layout y modales de login/registro
├── main.tsx                 # Punto de entrada
├── index.css                # Tokens de tema (@theme) y fuentes
├── styles/global.css        # Estilos globales (autofill, SweetAlert, etc.)
├── assets/                  # SVGs (logos, carga)
├── auth/                    # LoginModal.tsx, RegisterModal.tsx
├── components/
│   ├── pages/               # Páginas: Inicio, DetalleProducto, Carrito, Favoritos,
│   │                        #   Busqueda, Contacto, Ayuda, Administrador,
│   │                        #   FormularioProducto, RecuperarPassword,
│   │                        #   PagoExitoso, PagoFallido, Error404
│   ├── products/            # GrillaProductos.tsx
│   ├── routes/              # ProtectorAdmin.tsx (guard de rutas admin)
│   └── shared/              # Menu.tsx, Footer.tsx
├── context/
│   ├── AuthContext.tsx      # Sesión y rol (fuente única de verdad)
│   └── AppContext.tsx       # Carrito y favoritos (estado local)
├── helpers/
│   ├── queries.ts           # TODAS las peticiones de productos/categorías
│   └── catalogo.ts          # Carga y validación de páginas del catálogo
└── service/
    └── AuthService.ts       # TODAS las peticiones de auth/usuarios
```

## Endpoints del backend

Base URL de productos/categorías: `import.meta.env.VITE_API_FULLSPORT`, con fallback a `/api` en producción (Netlify redirige `/api/*` al backend). Ver `src/helpers/queries.ts`.

Base URL de auth/usuarios: **hardcodeada** en `src/service/AuthService.ts` (`http://localhost:3000/api/...`) — ver "Inconsistencia conocida" más abajo.

### Contrato que consume el frontend

| Método | Ruta | Función · archivo | Notas |
|---|---|---|---|
| GET | `/api/productos?pagina=&limite=&termino=` | `listarProductos` · `helpers/queries.ts` | Acepta `AbortSignal` |
| GET | `/api/productos/:id` | `obtenerProducto` · `helpers/queries.ts` | |
| GET | `/api/categorias` | `listarCategorias` · `helpers/queries.ts` | |
| POST | `/api/auth/register` | `registerUser` · `service/AuthService.ts` | `credentials: 'include'` |
| POST | `/api/auth/verificar-correo` | `verifyEmail` | Código de verificación de email |
| POST | `/api/auth/reenviar-codigo` | `resendVerificationCode` | |
| POST | `/api/auth/login` | `loginUser` | El JWT viaja en cookie HttpOnly (Set-Cookie) |
| GET | `/api/auth/sesion` | `getSession` | Devuelve `{ autenticado, usuario }`; sin sesión → `null` |
| POST | `/api/auth/logout` | `logoutUser` | Limpia la cookie en el backend |
| POST | `/api/auth/solicitar-recuperacion` | `requestPasswordRecovery` | |
| POST | `/api/auth/verificar-recuperacion` | `verifyRecoveryCode` | |
| POST | `/api/auth/restablecer-password` | `resetPassword` | |
| GET | `/api/usuarios/perfil` | `getUserProfile` | `credentials: 'include'`; 401 → `null` |

El repo `../FullSport-backend` hoy solo implementa `GET /api/prueba`; el resto del contrato está pendiente de implementar allá.

### Sin endpoints (hoy)

- **Carrito y favoritos**: estado local en `AppContext` (`Set<string>`), sin persistencia ni API.
- **Pagos**: `PagoExitoso`/`PagoFallido` existen como páginas pero no consumen ninguna pasarela todavía.
- **CRUD de productos** (`/administrador`): `FormularioProducto` aún no llama a la API.

### Inconsistencia conocida (documentada, no corregida)

`AuthService.ts` ignora `VITE_API_FULLSPORT` y usa `http://localhost:3000/api/...` directamente. En producción esas llamadas fallarán hasta unificar el base URL. Si trabajás en esto, usá el mismo patrón de `queries.ts` (env con fallback a `/api`).

### Errores

Las respuestas de auth traen `{ mensaje: string }` en el cuerpo; `realizarPeticion` lanza `Error(mensaje)` cuando `!response.ok`. Los endpoints de catálogo devuelven `{ productos, total, totalPaginas }`.

## Convenciones de código

- **Idioma español** en UI, comentarios, nombres de variables/funciones y commits.
- Componentes funcionales con flecha + `export default`; interfaces/tipos con nombre en mayúscula (`ProductoCatalogo`, `ContextoApp`).
- Nombres en `camelCase` (componentes en `PascalCase`).
- `verbatimModuleSyntax` está activo → los tipos se importan con `import type { ... }`.
- `noUnusedLocals` y `noUnusedParameters` activos → no dejar imports, variables ni parámetros sin usar.
- Los imports de rutas relativas usan extensión (`.tsx`/`.ts`) en algunos archivos y no en otros; respetar el estilo del archivo existente al editarlo, no migrar masivamente.
- Formularios con React Hook Form: validación declarada en las opciones de `register(...)` (no hay librería de schema como zod).
- Accesibilidad: usar `role="status"`/`role="alert"`, `aria-label`, `aria-busy` donde el código ya lo hace (ver `GrillaProductos`).

## Reglas de API y auth

1. **No usar `fetch` suelto en componentes.** Toda petición va en `src/helpers/queries.ts` (productos/categorías) o `src/service/AuthService.ts` (auth/usuarios).
2. **El JWT vive solo en la cookie HttpOnly.** Nunca guardar tokens ni datos de sesión en `localStorage`. Todas las peticiones autenticadas llevan `credentials: 'include'`.
3. **Sesión y rol** provienen únicamente de `AuthContext` (`useAuth()`). Nunca de `AppContext` ni de `localStorage`.
4. **Carrito y favoritos** viven en `AppContext` (`useAppContext()`).
5. **Rutas admin**: `/administrador/*` está protegido por `ProtectorAdmin`, que exige `isAuthenticated && user.rol === 'admin'`. Agregar rutas nuevas de admin dentro de ese bloque en `App.tsx`.
6. **Validar las respuestas antes de usarlas** (patrón de `helpers/catalogo.ts`: chequear `respuesta.ok` y la forma de los datos, lanzar `Error` con mensaje en español).
7. Las peticiones de catálogo aceptan `AbortSignal`; respetar el `AbortController` en `useEffect` al agregar cargas nuevas.

## Design tokens (Tailwind v4)

Definidos en `src/index.css` bajo `@theme`. Usar estas clases, no colores hex sueltos:

| Token | Valor | Uso |
|---|---|---|
| `negro` | `#0b0b0c` | Fondo principal |
| `lima` | `#d4ff3a` | Acento / highlight |
| `hueso` | `#f4f4f1` | Texto sobre oscuro, fondo claro |
| `coral` | `#ff5a36` | Alertas / errores |
| `gris` | `#a1a1a6` | Texto secundario |
| `blanco` | `#ffffff` | Texto |
| `borde-oscuro` | `#2c2c2f` | Bordes |

- Fuentes: `font-titulo` (Anton) para títulos, `font-texto` (Inter) para cuerpo.
- Nota: `global.css` y algunos componentes usan hex literales en estilos puntuales; al tocar esos lugares, preferir el token equivalente si es directo.

## Flujo git

- `main`: lo que se entrega.
- `dev`: donde se unen los Pull Requests.
- Cada tarea en su propia rama `feat/*` (o `fix/*`) que sale de `dev`.
- Los PRs van hacia `dev`. Commits descriptivos en español.

## Checklist antes de dar por terminado un cambio

1. `pnpm run lint` sin errores.
2. `pnpm run build` compila (incluye chequeo de tipos estricto de `tsc -b`).
3. No hay `fetch` nuevo fuera de `helpers/queries.ts` ni `service/AuthService.ts`.
4. No se guardó nada de sesión en `localStorage`.
5. Los textos nuevos están en español.
6. Si se agregó una ruta admin, quedó bajo `ProtectorAdmin` en `App.tsx`.
