<div align="center">

<img src="docs/banner-fullsport.svg" alt="FullSport" width="100%" />

# FullSport · Frontend

**Tienda online de ropa deportiva y elementos de entrenamiento.**
Proyecto final del curso Full Stack Web de RollingCode School · Grupo 2 · 2026

<a href="https://fullsport.netlify.app"><img src="https://img.shields.io/badge/Ver%20la%20tienda-fullsport.netlify.app-D4FF3A?style=for-the-badge&labelColor=0B0B0C" alt="Ver la tienda" /></a>
<a href="https://github.com/Rosaryto/FullSport-backend"><img src="https://img.shields.io/badge/Repositorio-Backend-F4F4F1?style=for-the-badge&labelColor=0B0B0C" alt="Repositorio del backend" /></a>

</div>

---

## Sobre el proyecto

FullSport es un e-commerce donde se puede recorrer el catálogo por categorías, buscar productos, guardarlos en favoritos, armar el carrito y pagar con Mercado Pago. Tiene registro con verificación por correo, recuperación de contraseña y un panel de administración para manejar productos, categorías y usuarios.

Este repositorio es la parte visual (lo que ve el cliente). Se conecta con la [API de FullSport](https://github.com/Rosaryto/FullSport-backend), publicada en Render.

## Funcionalidades

- Inicio con slider de productos destacados, categorías y publicidad
- Catálogo con grilla, paginación y detalle de cada producto
- Búsqueda por nombre o categoría, con búsquedas populares
- Registro, verificación de correo, inicio de sesión y recuperación de contraseña
- Favoritos guardados en la cuenta del usuario
- Carrito con datos de envío y pago con Mercado Pago
- Pantallas de pago aprobado, pendiente y rechazado, y sección Mis compras
- Panel de administración: productos (con subida de fotos), categorías y usuarios
- Contacto, preguntas frecuentes, pantalla de carga y página 404 propia
- Diseño adaptado a computadora, tablet y celular

## Tecnologías

**Desarrollo**

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![React Router](https://img.shields.io/badge/React%20Router-CA4245?style=flat-square&logo=reactrouter&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![React Hook Form](https://img.shields.io/badge/React%20Hook%20Form-EC5990?style=flat-square&logo=reacthookform&logoColor=white)
![SweetAlert2](https://img.shields.io/badge/SweetAlert2-F27474?style=flat-square)
![React Icons](https://img.shields.io/badge/React%20Icons-E91E63?style=flat-square&logo=react&logoColor=white)

**Servicios**

![Netlify](https://img.shields.io/badge/Netlify-00C7B7?style=flat-square&logo=netlify&logoColor=white)
![Mercado Pago](https://img.shields.io/badge/Mercado%20Pago-00B1EA?style=flat-square&logo=mercadopago&logoColor=white)
![Cloudinary](https://img.shields.io/badge/Cloudinary-3448C5?style=flat-square&logo=cloudinary&logoColor=white)

**Herramientas de trabajo**

![pnpm](https://img.shields.io/badge/pnpm-F69220?style=flat-square&logo=pnpm&logoColor=white)
![Git](https://img.shields.io/badge/Git-F05032?style=flat-square&logo=git&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-181717?style=flat-square&logo=github&logoColor=white)
![VS Code](https://img.shields.io/badge/VS%20Code-007ACC?style=flat-square&logo=visualstudiocode&logoColor=white)
![Trello](https://img.shields.io/badge/Trello-0052CC?style=flat-square&logo=trello&logoColor=white)
![Slack](https://img.shields.io/badge/Slack-4A154B?style=flat-square&logo=slack&logoColor=white)
![Canva](https://img.shields.io/badge/Canva-00C4CC?style=flat-square&logo=canva&logoColor=white)

## Cómo correrlo en tu compu

Necesitás tener instalado [Node.js](https://nodejs.org) y [pnpm](https://pnpm.io).

```bash
git clone https://github.com/Rosaryto/FullSport-frontend.git
cd FullSport-frontend
pnpm install
```

Copiá el archivo `.env.example` con el nombre `.env` y completá los datos. Después:

```bash
pnpm dev
```

La página se abre en `http://localhost:5173`. Para que carguen los productos, el [backend](https://github.com/Rosaryto/FullSport-backend) tiene que estar prendido.

| Comando | Para qué sirve |
|---|---|
| `pnpm dev` | Levanta la página en modo desarrollo |
| `pnpm build` | Arma la versión final para publicar |
| `pnpm preview` | Muestra la versión final en local |
| `pnpm lint` | Revisa el código |

## Variables de entorno

| Variable | Para qué sirve |
|---|---|
| `VITE_API_FULLSPORT` | Dirección de la API. En local `http://localhost:3000/api`, en Netlify `/api` |
| `VITE_FULLSPORT_EMAIL` | Correo de contacto que aparece en el sitio |
| `VITE_FULLSPORT_TELEFONO` | Teléfono del footer |
| `VITE_FULLSPORT_DIRECCION` | Dirección del footer |
| `VITE_FULLSPORT_INSTAGRAM` | Link a Instagram |
| `VITE_FULLSPORT_FACEBOOK` | Link a Facebook |
| `VITE_FULLSPORT_WHATSAPP` | Link a WhatsApp |
| `VITE_FULLSPORT_DATA_FISCAL_QR` | Imagen del QR de Data Fiscal |

En Netlify, el archivo `netlify.toml` redirige `/api` hacia el backend en Render, así el navegador trabaja siempre con la misma dirección.

## Páginas

| Ruta | Página |
|---|---|
| `/` | Inicio |
| `/destacados` | Productos destacados |
| `/producto/:id` | Detalle de producto |
| `/busqueda` | Resultados de búsqueda |
| `/favoritos` | Favoritos |
| `/carrito` | Carrito, envío y pago |
| `/mis-compras` | Historial de compras |
| `/pago/exito` · `/pago/pendiente` · `/pago/error` | Estado del pago |
| `/contacto` · `/ayuda` | Contacto y preguntas frecuentes |
| `/administrador` | Panel de administración (solo admin) |
| `*` | Página 404 |

## Estructura de carpetas

```
src/
├── assets/          logos, pantalla de carga e imágenes
├── auth/            ventanas de inicio de sesión y registro
├── components/
│   ├── pages/       una página por archivo (inicio y administrador con sus partes)
│   ├── products/    grilla y tarjeta de producto
│   ├── routes/      protección de las rutas del administrador
│   └── shared/      menú, footer, pantalla de carga y volver arriba
├── context/         sesión, favoritos y datos generales de la app
├── helpers/         pedidos a la API y funciones de ayuda
├── interfaces/      tipos de TypeScript (Producto, Categoria, Usuario...)
├── service/         servicio de autenticación
└── styles/          estilos globales
```

## Marca

| | Color | Uso |
|---|---|---|
| ![](https://img.shields.io/badge/-%20%20%20%20%20-0B0B0C?style=flat-square) | `#0B0B0C` Negro | Fondos y textos |
| ![](https://img.shields.io/badge/-%20%20%20%20%20-D4FF3A?style=flat-square) | `#D4FF3A` Lima | Color principal y botones |
| ![](https://img.shields.io/badge/-%20%20%20%20%20-F4F4F1?style=flat-square) | `#F4F4F1` Hueso | Fondos claros |
| ![](https://img.shields.io/badge/-%20%20%20%20%20-FF5A36?style=flat-square) | `#FF5A36` Coral | Ofertas y avisos |
| ![](https://img.shields.io/badge/-%20%20%20%20%20-A1A1A6?style=flat-square) | `#A1A1A6` Gris | Textos secundarios |

Tipografías: **Anton** para títulos e **Inter** para textos.

## Forma de trabajo

Trabajamos con Scrum en tres sprints, con el tablero en Trello y la comunicación del equipo en Slack.

- `main`: la versión publicada en Netlify
- `dev`: donde se unen las tareas terminadas
- Cada tarea en su propia rama (`feat/...` o `fix/...`) que sale de `dev` y vuelve por Pull Request, revisado por otro integrante

## Equipo

| Integrante | GitHub | Qué hizo |
|---|---|---|
| **Rosario Pierrestegui** · Scrum Master | [@Rosaryto](https://github.com/Rosaryto) | Organización del equipo en Scrum, Trello y Slack. Marca, logo y mockup. Base del proyecto, menú, inicio y slider, destacados, pantalla de carga y panel de administración. Favoritos (back) y correos con Brevo. Creó las cuentas del proyecto (Gmail fullsport.dev, Brevo, Cloudinary e Instagram), publicó la tienda en Netlify y Render, y cargó los productos con sus fotos |
| **Ricardo Vosahlo** | [@ricardovosahlounsta-cloud](https://github.com/ricardovosahlounsta-cloud) | Categorías y publicidad, detalle de producto, subida de imágenes |
| **José Taboada** | [@JosemT03](https://github.com/JosemT03) | Productos, grilla y paginación, página de favoritos, footer, contacto y ayuda |
| **Victoria Micaela Ponce** | [@vimi08](https://github.com/vimi08) | Usuarios y sesión, login, registro y recuperación de contraseña, búsqueda |
| **Eliana Gatti** | [@elitagatti-ui](https://github.com/elitagatti-ui) | Carrito, pago con Mercado Pago, pantallas de pago y Mis compras |

<div align="center">

---

Hecho por el Grupo 2 de RollingCode School · 2026

</div>
