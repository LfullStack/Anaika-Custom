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

## Antes de publicar

1. Sustituye el catálogo, precios, fotos y testimonios de ejemplo.
2. Cambia las credenciales del panel y define un `AUTH_SECRET` largo y aleatorio.
3. Configura el número de WhatsApp, correo, redes y datos del atelier reales.
4. Sirve la tienda por HTTPS y respalda `server/data/store.json` y `server/uploads/`.
5. Considera migrar de JSON a una base de datos si esperas tráfico o escrituras concurrentes altas.
6. Revisa las políticas de envío, cambios y tratamiento de datos con el negocio.

## Créditos

Fotografía de ejemplo: [Pexels](https://www.pexels.com/) (licencia Pexels). Tipografías: Google Fonts (Bebas Neue, Caveat, DM Sans, Instrument Serif y Syne). Iconos: [Lucide](https://lucide.dev/).
