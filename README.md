# ANAIKA · Custom Design

Tienda online de ropa personalizada con editor de diseños, bolsa persistente, checkout por WhatsApp y panel administrativo. Construida con React + Vite + TypeScript y un servidor Express con persistencia en archivos JSON.

> **Contenido de demostración.** El catálogo, los testimonios, las fotos y los datos comerciales incluidos son contenido de ejemplo editable. No representan inventario, reseñas ni ventas reales. Sustitúyelos antes de publicar la tienda.

---

## Requisitos

- Node.js 20 o superior
- npm 10 o superior

## Puesta en marcha

```bash
npm install
copy .env.example .env    # Windows CMD
# cp .env.example .env    # macOS / Linux
npm run dev
```

- Tienda: <http://localhost:5173>
- API: <http://localhost:5174>
- Panel: <http://localhost:5173/admin>

El servidor crea automáticamente la base de datos en `server/data/store.json` y la carpeta de subidas en `server/uploads/` la primera vez que arranca.

### Acceso inicial al panel

| Campo | Valor |
| --- | --- |
| Correo | `admin@anaika.co` |
| Contraseña | `anaika2026` |

Cambia `ADMIN_EMAIL`, `ADMIN_PASSWORD` y `AUTH_SECRET` en `.env` antes de publicar. El token de sesión del panel dura 12 horas y se guarda en `sessionStorage`.

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia Vite (5173) y la API Express (5174) con recarga automática. |
| `npm run dev:web` | Solo el frontend. |
| `npm run dev:api` | Solo la API. |
| `npm run build` | Comprueba TypeScript y genera `dist/`. |
| `npm start` | Sirve `dist/` y la API desde Express en `PORT` (5174 por defecto). |
| `npm run preview` | Previsualiza el build de Vite. |

## Docker

La imagen compila el frontend y sirve la tienda y la API desde un único contenedor Node.

```bash
copy .env.example .env      # opcional: credenciales y datos reales
docker compose up -d --build
```

La tienda queda en <http://localhost:5174>. Los datos persisten en los volúmenes `anaika-data` y `anaika-uploads`:

- `anaika-data` → `/app/data` (equivalente a `server/data`)
- `anaika-uploads` → `/app/uploads` (equivalente a `server/uploads`)

Comandos útiles:

```bash
docker compose logs -f          # ver logs
docker compose down             # detener (conserva los datos)
docker compose down -v          # detener y borrar los datos
docker compose up -d --build    # reconstruir tras cambiar código
```

También puedes usar Docker sin Compose:

```bash
docker build -t anaika .
docker run -d --name anaika -p 5174:5174 \
  --env-file .env \
  -e DATA_DIR=/app/data \
  -e UPLOAD_DIR=/app/uploads \
  -v anaika-data:/app/data \
  -v anaika-uploads:/app/uploads \
  anaika
```

En un servidor con Docker, coloca un proxy inverso (Caddy, Nginx o Traefik) delante para HTTPS y el dominio real. Si usas montajes de carpetas del host en vez de volúmenes, asegúrate de que el usuario `node` (UID 1000) pueda escribir en ellas.

## Variables de entorno

Todas son opcionales; los valores por defecto están en `server/index.js` y `server/data/seed.js`.

| Variable | Uso |
| --- | --- |
| `PORT` | Puerto de Express (por defecto `5174`). |
| `DATA_DIR` | Carpeta alternativa para `store.json` (útil en Docker). |
| `UPLOAD_DIR` | Carpeta alternativa para las imágenes subidas (útil en Docker). |
| `NODE_ENV` | En `production` sirve el build de `dist/`. |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Credenciales del panel. |
| `AUTH_SECRET` | Secreto para firmar el token HMAC del panel. |
| `STORE_WHATSAPP` | Número de WhatsApp en formato internacional sin `+`. |
| `STORE_EMAIL` | Correo público de la tienda. |
| `STORE_INSTAGRAM` / `STORE_TIKTOK` | Enlaces a redes sociales. |
| `STORE_CITY` / `STORE_ADDRESS` | Datos del atelier. |
| `SHIPPING_COST` | Costo de envío estándar en COP. |
| `FREE_SHIPPING_THRESHOLD` | Subtotal desde el cual el envío es gratis. |
| `PAYMENT_PROVIDER` | Identificador de la pasarela (`none` por defecto). |

## Funcionalidades

- **Inicio:** hero, productos destacados, novedades, más vendidos, pasos de personalización, editorial, testimonios y CTA final.
- **Catálogo:** búsqueda, filtros por categoría, precio y disponibilidad, ordenamiento, variantes de talla y color y páginas de producto.
- **Personalizador:** selección de prenda, talla y color; carga de JPG/PNG/WEBP hasta 8 MB; texto con tipografía, tamaño, color y grosor; arrastrar, escalar, rotar, duplicar y eliminar capas; vistas frontal y trasera; área de impresión visible; diseños guardados en el dispositivo; añadir a la bolsa con la personalización.
- **Bolsa y checkout:** persistencia en `localStorage`, cantidades, resumen, validación de datos, envío o recogida, pago por WhatsApp, transferencia o contraentrega y confirmación con enlace de WhatsApp prellenado.
- **Panel administrativo:** métricas, CRUD de productos con imágenes y áreas de impresión, gestión de pedidos y estados, diseños recibidos, inventario, mensajes y configuración de la tienda.
- **Contenido:** sobre nosotros, contacto, preguntas frecuentes, envíos y cambios/devoluciones.
- **Extras:** SEO por página, sitemap, `robots.txt`, navegación accesible, animaciones sutiles, botón flotante de WhatsApp y diseño adaptable.

## Persistencia

- `server/data/store.json`: productos, pedidos, mensajes, suscriptores y configuración.
- `server/uploads/`: imágenes subidas desde el personalizador o el panel.
- `localStorage` del navegador: bolsa (`anaika:cart`), diseños guardados (`anaika:designs`) y último pedido (`anaika:last-order`).

Los pedidos se crean en el servidor y descuentan stock. Las imágenes de diseño se validan por firma binaria y se limitan a rutas `/uploads/` o `/images/`.

## Pagos

La creación de pedidos ya llama a `createPaymentIntent()` en `server/payments.js`. El proveedor por defecto es `none`: el pedido se registra y el pago se coordina por WhatsApp, transferencia o contraentrega.

Para conectar una pasarela real (Wompi, Mercado Pago, Stripe, etc.):

1. Implementa `createPaymentIntent()` en `server/payments.js` con las credenciales del proveedor.
2. Devuelve la referencia/URL de pago y guárdala en el pedido.
3. Añade el webhook del proveedor para actualizar el estado de pago del pedido.
4. Ajusta el checkout para redirigir al usuario cuando `payment.redirectUrl` exista.

## Estructura

```text
anaika/
├─ public/                 # Imágenes, favicon, robots.txt
├─ server/
│  ├─ index.js             # API Express, auth, uploads, SPA
│  ├─ payments.js          # Punto de extensión de pagos
│  ├─ data/                # store.json y semilla del catálogo
│  └─ uploads/             # Archivos subidos en runtime
├─ src/
│  ├─ components/          # UI, layout, personalizador
│  ├─ context/             # Carrito, sesión admin, ajustes, toasts
│  ├─ hooks/               # Hooks de UI
│  ├─ lib/                 # API, formato, validación, storage
│  ├─ pages/               # Páginas públicas y admin
│  └─ styles/              # Sistema de diseño CSS modular
└─ vite.config.ts          # Proxy /api y /uploads hacia Express
```

## Despliegue en Netlify (gratis, funcional)

El proyecto está adaptado para Netlify: el frontend se publica en `dist/` y la API Express corre como **Netlify Function** (serverless). Los datos y las imágenes subidas se guardan en **Netlify Blobs** (persistente), no en el disco local.

### Pasos
1. Sube el repo a GitHub (ya hecho: `LfullStack/Anaika-Custom`).
2. En Netlify: **Add new site → Import an existing project** → GitHub → selecciona el repo.
3. Netlify detecta `netlify.toml` automáticamente:
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Functions: `netlify/functions`
4. En **Site configuration → Environment variables** agrega (ver abajo).
5. Deploy. La tienda queda en `https://TU-SITIO.netlify.app`.

> Importante: habilita/usa **Netlify Blobs** (viene incluido en los planes de Netlify; el plan gratuito lo soporta). Sin Blobs la función no podrá guardar pedidos/productos.

### Variables de entorno en Netlify (Site settings → Environment variables)

| Variable | Valor |
| --- | --- |
| `ADMIN_EMAIL` | `admin@anaika.co` (o tu correo) |
| `ADMIN_PASSWORD` | una contraseña segura (cámbiala) |
| `AUTH_SECRET` | un texto largo y aleatorio |
| `STORE_WHATSAPP` | `573332734506` |
| `STORE_EMAIL` | `anaisgraterol2006@gmail.com` |
| `STORE_INSTAGRAM` | `https://www.instagram.com/anaika1.0/` |
| `STORE_TIKTOK` | `https://www.tiktok.com/@anaika.1` |
| `STORE_CITY` | `Cartagena (Bolívar), Colombia` |
| `STORE_ADDRESS` | `Cartagena (Bolívar), Colombia` |
| `SHIPPING_COST` | `15000` |
| `FREE_SHIPPING_THRESHOLD` | `300000` |
| `PAYMENT_PROVIDER` | `none` |

### Notas importantes (Netlify)
- **Persistencia:** se usa Netlify Blobs (clave `store` para datos y `uploads/*` para imágenes). Esto reemplaza `server/data/store.json` y `server/uploads/` en producción.
- **Límite de subida:** en Netlify Functions el body está limitado (~6 MB). El personalizador acepta imágenes de hasta **4 MB** en Netlify (8 MB en local/Docker).
- **Primer arranque:** si no hay datos en Blobs, se crea el catálogo demo + ajustes desde las variables de entorno.
- **Sitemap:** `/sitemap.xml` se sirve por la función (redirigido en `netlify.toml`).
- Si ves que no carga la data, revisa **Functions logs** en Netlify y confirma que las variables estén definidas y el deploy terminó bien.

## Antes de publicar

1. Sustituye el catálogo, precios, fotos y testimonios de ejemplo.
2. Cambia las credenciales del panel y define un `AUTH_SECRET` largo y aleatorio.
3. Confirma número de WhatsApp, correo, redes, dirección/horario y políticas reales.
4. Revisa las políticas de envío, cambios y tratamiento de datos con el negocio.
5. Para Docker/VPS: respalda `server/data/store.json` y `server/uploads/` (o el volumen). Para Netlify: los datos viven en Netlify Blobs.

## Créditos

Fotografía de ejemplo: [Pexels](https://www.pexels.com/) (licencia Pexels). Tipografías: Google Fonts (Bebas Neue, Caveat, DM Sans, Instrument Serif y Syne). Iconos: [Lucide](https://lucide.dev/).
