import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FotoModelo } from "@/components/FotoModelo";
import { PanelCompra } from "@/components/PanelCompra";
import { TIENDA } from "@/config/tienda";
import { PRODUCTOS, SUELA_ETIQUETA, getProducto, nombreCategoria } from "@/lib/catalogo";

export const dynamicParams = false;

export function generateStaticParams() {
  return PRODUCTOS.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const p = getProducto((await params).id);
  if (!p) return {};
  const titulo = `${p.codigo} · ${nombreCategoria(p.categoria)} ${p.subcategoria}`;
  const desc = `${p.codigo} (${p.sku}) – ${nombreCategoria(p.categoria)}, ${p.subcategoria}, suela ${SUELA_ETIQUETA[p.suela].toLowerCase()}. Tallas ${p.tallas[0]?.talla}–${p.tallas.at(-1)?.talla}. Pide por WhatsApp con envío a toda Colombia.`;
  return {
    title: titulo,
    description: desc,
    alternates: { canonical: `/modelo/${p.id}/` },
    openGraph: { type: "website", title: `${titulo} | FUTPRO.CO`, description: desc, images: [{ url: p.og, alt: p.imagenes[0].alt }] },
  };
}

export default async function PaginaModelo({ params }: { params: Promise<{ id: string }> }) {
  const p = getProducto((await params).id);
  if (!p) notFound();
  const relacionados = PRODUCTOS.filter((x) => x.subcategoria === p.subcategoria && x.id !== p.id)
    .sort((a, b) => Math.abs(+a.id - +p.id) - Math.abs(+b.id - +p.id))
    .slice(0, 4);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `FUTPRO ${p.codigo}`,
    sku: p.sku,
    image: `${TIENDA.dominio}${p.og}`,
    category: `${nombreCategoria(p.categoria)} > ${p.subcategoria}`,
    ...(p.precio != null && {
      offers: {
        "@type": "Offer",
        priceCurrency: "COP",
        price: p.precio,
        availability: p.agotado ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
        url: `${TIENDA.dominio}/modelo/${p.id}/`,
      },
    }),
  };
  const anterior = PRODUCTOS[PRODUCTOS.indexOf(p) - 1];
  const siguiente = PRODUCTOS[PRODUCTOS.indexOf(p) + 1];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav aria-label="Ruta" className="mb-6 flex flex-wrap items-center gap-1 text-sm text-ink/60">
        <Link href="/" className="hover:text-ink">Inicio</Link> /
        <Link href={`/?cat=${p.categoria}#catalogo`} className="hover:text-ink">{nombreCategoria(p.categoria)}</Link> /
        <span className="font-semibold text-ink">{p.codigo}</span>
      </nav>
      <PanelCompra p={p} tituloComoH1 />
      <div className="mt-8 flex justify-between text-sm font-semibold">
        {anterior ? <Link href={`/modelo/${anterior.id}/`} className="hover:underline">← {anterior.codigo}</Link> : <span />}
        {siguiente && <Link href={`/modelo/${siguiente.id}/`} className="hover:underline">{siguiente.codigo} →</Link>}
      </div>
      {relacionados.length > 0 && (
        <section className="mt-14">
          <h2 className="titulo text-3xl">También en {p.subcategoria}</h2>
          <ul className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
            {relacionados.map((r) => (
              <li key={r.id}>
                <Link href={`/modelo/${r.id}/`} className="group block overflow-hidden rounded-2xl bg-white ring-1 ring-ink/5 hover:ring-oro">
                  <FotoModelo img={r.imagenes[0]} className="aspect-[4/5] w-full object-contain transition group-hover:scale-105" />
                  <span className="titulo block px-3 py-2 text-lg">{r.codigo}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
