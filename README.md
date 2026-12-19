# FUTPRO.CO — Tienda online

Tienda estática (Next.js 16 + React 19 + TypeScript + Tailwind 4) construida a partir de `source/Catalogo_FutPro_corregido.pdf` (80 páginas, MODELO 001–318).

> El PDF del catálogo es material interno: se guarda solo en tu computador (`source/`, ignorado por git) y no se sube al repositorio.

```bash
npm install
npm run catalogo   # (opcional) re-extrae las fotos del PDF → public/modelos + data/catalogo.json
npm run dev        # http://localhost:3000
npm run build      # genera /out (HTML estático por modelo) — subir /out a cualquier hosting
```

> Requiere Python 3 + `pip install pymupdf pillow` solo para `npm run catalogo`.

---

## 1. Esquema de datos

Fuente única: **`data/catalogo.json`** (tipado en `src/lib/types.ts`). Se puede editar a mano; si vuelves a correr el script, los campos editados se **conservan** (solo se regeneran las rutas de imagen).

| Campo | Tipo | Notas |
|---|---|---|
| `id` | `"045"` | número del PDF, con ceros |
| `sku` | `"FP-045"` | |
| `codigo` | `"MODELO 045"` | lo que busca el cliente |
| `nombre` | string | por defecto "Modelo 045"; editable |
| `categoria` | `futbol` \| `turf-sala` \| `basquet` \| `urbano` | |
| `subcategoria` | string | Campo (taches), Grama sintética, Fútbol sala, Cancha cubierta, Casual, Running, Sandalias, Skate |
| `suela` | `FG` \| `AG` \| `TF` \| `IC` \| `Cancha` \| `Urbana` | |
| `colores` | string[] | vacío: **pendiente**, se usa en la búsqueda |
| `tallas` | `{ talla, stock }[]` | `stock:false` deshabilita la talla |
| `precio` | number \| null | COP; `null` muestra "Consultar" |
| `imagenes` | `{ src, avif, w, h, alt }[]` | admite varias (empeine, suela…) → galería |
| `og` | string | JPG para OpenGraph/WhatsApp |
| `destacado`, `agotado` | boolean | |
| `descripcion` | string | |
| `pagina` | number | página del PDF |

Ejemplo:

```json
{
  "id": "045", "sku": "FP-045", "codigo": "MODELO 045", "nombre": "Modelo 045",
  "categoria": "basquet", "subcategoria": "Cancha cubierta", "suela": "Cancha",
  "colores": [], "tallas": [{ "talla": "38", "stock": true }, { "talla": "39", "stock": true }],
  "precio": 259900,
  "imagenes": [{ "src": "/modelos/045.webp", "avif": "/modelos/045.avif", "w": 315, "h": 560, "alt": "FUTPRO Modelo 045 – vista principal" }],
  "og": "/og/045.jpg", "destacado": false, "agotado": false, "descripcion": "", "pagina": 12
}
```

**Script de mapeo** (`scripts/extraer_catalogo.py`): lee cada página, descarta el logo de la cabecera y asigna cada foto a su modelo por su **posición en la cuadrícula 2×2** (no por el orden interno del PDF). La clasificación inicial (categoría, tallas, precios de ejemplo, destacados) está en `scripts/clasificacion.json`; se hizo revisando visualmente las 80 páginas y **conviene que alguien de FUTPRO la revise**.

Resultado inicial: Fútbol 56 · Sintética/Sala 49 (10 grama sintética, 39 fútbol sala) · Básquet 40 · Urbano 173.

## 2. Arquitectura

```
data/catalogo.json            ← 318 modelos (fuente de verdad)
scripts/extraer_catalogo.py   ← PDF → imágenes WebP/AVIF/JPG + JSON
scripts/clasificacion.json    ← reglas de categoría, tallas y precios base
scripts/postbuild.mjs         ← corrige nombres de archivos de prefetch en el export (ver nota)
server/wompi-firma.example.ts ← función serverless de ejemplo para firmar pagos
src/config/tienda.ts          ← WhatsApp, correo, Instagram, Wompi  ⚠️ editar
src/lib/   catalogo.ts (carga + búsqueda) · pedido.ts (totales, WhatsApp, validación) · wompi.ts · faq.ts · types.ts
src/store/tienda.tsx          ← contexto: carrito (localStorage), vista rápida, búsqueda, filtros
src/app/   page.tsx (home) · modelo/[id]/page.tsx (318 fichas SSG) · sitemap.ts · robots.ts
src/components/
  Header        buscador instantáneo con sugerencias + carrito
  Hero          portada con muro de fotos reales en movimiento, accesos por disciplina, destacados
  Catalogo      filtros (disciplina, tipo, talla), orden, "cargar más" de 24 en 24
  VistaRapida   modal con PanelCompra (galería, talla, cantidad)
  SelectorTalla · GuiaTallas (tabla EU/cm/US + superficies FG/AG/TF/IC)
  Carrito       panel lateral: editar talla/cantidad, subtotal, datos de envío con validación
  Soporte       guía de tallas y preguntas frecuentes
  Globales      layout común, footer, botón flotante WhatsApp, avisos
```

**Búsqueda**: `045`, `45`, `MODELO 045`, `FP-045`, `#318`, y palabras como *guayos, sala, sintética, básquet, casual*.

**Cierre de venta**:
- *WhatsApp*: mensaje estructurado (código, referencia, talla, cantidad, subtotal y datos de envío). El costo de envío no se calcula en la web: lo confirma el asesor.
- *Pago en línea* (oculto mientras esté desactivado): base para Wompi Web Checkout. Activar con `WOMPI.habilitado = true`, la llave pública y desplegar `server/wompi-firma.example.ts` (la llave secreta va solo en el servidor). Confirma los nombres de parámetros con la documentación vigente de Wompi y configura el webhook de eventos antes de despachar.
- Validación de dirección colombiana (Calle/Cra/Dg/Tv/Av + número), celular 3XX, cédula, departamento.
- No hay descuentos, combos ni sección de mayoristas hasta definirlos con el dueño.

**SEO / rendimiento**: una página HTML por modelo con título, descripción, canonical, OpenGraph y JSON-LD `Product`; `sitemap.xml` con imágenes; imágenes AVIF→WebP con `loading="lazy"`, ancho/alto fijos (sin saltos de layout); mobile-first; fuentes autoalojadas por `next/font`.

> **Nota técnica**: Next 16 en modo `output: "export"` escribe los archivos de prefetch en carpetas anidadas, pero el navegador los pide con nombre plano; sin `scripts/postbuild.mjs` las fichas quedan en blanco al navegar desde el catálogo. Ya está incluido en `npm run build`.

## 3. Propuesta visual

- **Paleta** (del logo): negro `#0B0B0C` / carbón `#16171A`, dorado `#E3B23C` (hover `#F6D27A`, texto sobre claro `#B8871B`), hueso `#F6F4EF` de fondo, WhatsApp `#1FAA53`, rojo `#E5484D` (errores).
- **Tipografía**: Barlow Condensed 800 en mayúsculas para títulos y códigos de modelo (lectura tipo dorsal); Inter para texto y formularios.
- **Microcopy**: "Juega en otro nivel", "Busca “045”, “MODELO 318”, “sala”…", "Vista rápida", "Hablar con un asesor", "Enviar carrito por WhatsApp", "No encontramos ese modelo → Preguntar por WhatsApp", "Encuentra tu talla perfecta".

## 4. Checklist pre-lanzamiento

Datos que el PDF no trae (todo en `src/config/tienda.ts` y `data/catalogo.json`):
- [x] WhatsApp de la empresa: +57 310 583 3568 (`TIENDA.whatsapp`)
- [ ] Correo e Instagram reales
- [ ] Precios reales por modelo (hoy son precios base de ejemplo por categoría)
- [ ] Stock por talla (`stock:false`) y `agotado`
- [ ] Revisar clasificación y suela de cada modelo (especialmente FG vs AG)
- [ ] Colores por modelo (mejoran la búsqueda)
- [ ] Confirmar con el dueño: envíos a toda Colombia, medios de pago, política de cambios (textos en `src/lib/faq.ts` y `src/components/Hero.tsx`)
- [ ] Si se manejan descuentos o venta al por mayor, definirlos antes de agregarlos
- [ ] Validar la tabla de tallas con las hormas reales
- [ ] Fotos adicionales (suela/empeine) → agregar a `imagenes[]`
- [ ] Revisar que nombres, fotos y descripciones respeten las marcas registradas: el sitio a propósito no usa nombres de marca de terceros

Técnico:
- [ ] `TIENDA.dominio` correcto (canonical, sitemap, OG)
- [ ] Wompi: llave pública, función de firma desplegada, webhook, prueba en sandbox
- [ ] Política de privacidad / tratamiento de datos (Ley 1581 de 2012) enlazada en el checkout
- [ ] Términos y condiciones, derecho de retracto (Estatuto del Consumidor)
- [ ] Google Search Console + enviar `sitemap.xml`; Meta Pixel / GA4 si aplica
- [ ] Lighthouse móvil ≥ 90; probar en Android gama media con 4G
- [ ] Probar el flujo completo: buscar → vista rápida → talla → carrito → WhatsApp
