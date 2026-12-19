"""
Extrae las fotos del PDF del catálogo FUTPRO y genera:
  - public/modelos/NNN.webp  (+ .avif si Pillow lo soporta, + og/NNN.jpg para redes)
  - public/brand/logo.webp
  - data/catalogo.json      (318 registros tipados, ver src/lib/types.ts)

Cada página del PDF tiene una cuadrícula 2x2; el número de modelo se calcula por la
posición de la imagen (fila/columna), no por el orden interno del PDF.

Si data/catalogo.json ya existe, se CONSERVAN los campos editados a mano
(nombre, precio, tallas, colores, destacado, suela, descripcion,
categoria, subcategoria, agotado) y solo se regeneran las rutas de imagen.

Uso:
  pip install pymupdf pillow
  python scripts/extraer_catalogo.py source/Catalogo_FutPro_corregido.pdf
"""
from __future__ import annotations

import io
import json
import sys
from pathlib import Path

import pymupdf
from PIL import Image, features

ROOT = Path(__file__).resolve().parent.parent
OUT_IMG = ROOT / "public" / "modelos"
OUT_OG = ROOT / "public" / "og"
OUT_BRAND = ROOT / "public" / "brand"
OUT_JSON = ROOT / "data" / "catalogo.json"
CLASIF = ROOT / "scripts" / "clasificacion.json"

AVIF = features.check("avif")

EDITABLE = [
    "nombre", "precio", "tallas", "colores", "destacado",
    "suela", "descripcion", "categoria", "subcategoria", "agotado",
]


def pixmap_to_pil(doc: pymupdf.Document, xref: int) -> Image.Image:
    pix = pymupdf.Pixmap(doc, xref)
    info = doc.xref_get_key(xref, "SMask")
    if info[0] == "xref":
        try:
            mask = pymupdf.Pixmap(doc, int(info[1].split()[0]))
            pix = pymupdf.Pixmap(pix, mask)
        except Exception:
            pass
    if pix.colorspace and pix.colorspace.n not in (1, 3):
        pix = pymupdf.Pixmap(pymupdf.csRGB, pix)
    img = Image.open(io.BytesIO(pix.tobytes("png")))
    if img.mode in ("RGBA", "LA", "P"):
        bg = Image.new("RGB", img.size, (255, 255, 255))
        img = img.convert("RGBA")
        bg.paste(img, mask=img.split()[-1])
        img = bg
    return img.convert("RGB")


def categoria_de(n: int, clasif: dict) -> tuple[str, str, str]:
    """Devuelve (categoria, subcategoria, suela) a partir de scripts/clasificacion.json."""
    for regla in clasif["reglas"]:
        ids = set()
        for r in regla["modelos"]:
            if isinstance(r, list):
                ids.update(range(r[0], r[1] + 1))
            else:
                ids.add(r)
        if n in ids:
            return regla["categoria"], regla["subcategoria"], regla["suela"]
    d = clasif["porDefecto"]
    return d["categoria"], d["subcategoria"], d["suela"]


def main(pdf_path: str) -> None:
    doc = pymupdf.open(pdf_path)
    clasif = json.loads(CLASIF.read_text(encoding="utf-8"))
    tallas_por_cat: dict = clasif["tallasPorCategoria"]
    precios: dict = clasif["preciosBase"]
    destacados = set(clasif["destacados"])

    for d in (OUT_IMG, OUT_OG, OUT_BRAND):
        d.mkdir(parents=True, exist_ok=True)
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)

    previos = {}
    if OUT_JSON.exists():
        previos = {p["id"]: p for p in json.loads(OUT_JSON.read_text(encoding="utf-8"))}

    registros = []
    logo_hecho = False
    for pno, page in enumerate(doc):
        mid_x = page.rect.width / 2
        mid_y = (133 + 786) / 2  # centro vertical de la cuadrícula de 2 filas
        for info in page.get_image_info(xrefs=True):
            x0, y0, x1, y1 = info["bbox"]
            if y1 < 110:  # logo de la cabecera
                if not logo_hecho:
                    pixmap_to_pil(doc, info["xref"]).save(OUT_BRAND / "logo.webp", "WEBP", quality=90)
                    pixmap_to_pil(doc, info["xref"]).save(OUT_BRAND / "logo.png", "PNG")
                    logo_hecho = True
                continue
            cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
            fila = 0 if cy < mid_y else 1
            col = 0 if cx < mid_x else 1
            n = pno * 4 + fila * 2 + col + 1
            code = f"{n:03d}"

            img = pixmap_to_pil(doc, info["xref"])
            img.save(OUT_IMG / f"{code}.webp", "WEBP", quality=80, method=6)
            if AVIF:
                img.save(OUT_IMG / f"{code}.avif", "AVIF", quality=55)
            og = img.copy()
            og.thumbnail((600, 600))
            og.save(OUT_OG / f"{code}.jpg", "JPEG", quality=82, optimize=True)

            cat, sub, suela = categoria_de(n, clasif)
            base = {
                "id": code,
                "sku": f"FP-{code}",
                "codigo": f"MODELO {code}",
                "nombre": f"Modelo {code}",
                "categoria": cat,
                "subcategoria": sub,
                "suela": suela,
                "colores": [],
                "tallas": [{"talla": t, "stock": True} for t in tallas_por_cat[cat]],
                "precio": precios[cat],
                "imagenes": [
                    {
                        "src": f"/modelos/{code}.webp",
                        "avif": f"/modelos/{code}.avif" if AVIF else None,
                        "w": img.width,
                        "h": img.height,
                        "alt": f"FUTPRO Modelo {code} – vista principal",
                    }
                ],
                "og": f"/og/{code}.jpg",
                "destacado": n in destacados,
                "agotado": False,
                "descripcion": "",
                "pagina": pno + 1,
            }
            prev = previos.get(code)
            if prev:
                for k in EDITABLE:
                    if k in prev:
                        base[k] = prev[k]
            registros.append(base)

    registros.sort(key=lambda r: r["id"])
    OUT_JSON.write_text(json.dumps(registros, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"{len(registros)} modelos -> {OUT_JSON.relative_to(ROOT)} | AVIF: {AVIF}")
    faltan = sorted(set(range(1, len(doc) * 4 + 1)) - {int(r['id']) for r in registros})
    if faltan:
        print("Posiciones vacías (normal en la última página):", faltan)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else str(ROOT / "source" / "Catalogo_FutPro_corregido.pdf"))
