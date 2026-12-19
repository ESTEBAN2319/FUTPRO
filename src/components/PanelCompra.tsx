"use client";

import { useState } from "react";
import { nombreCategoria } from "@/lib/catalogo";
import { linkWhatsApp, precioTexto } from "@/lib/pedido";
import type { Producto } from "@/lib/types";
import { useTienda } from "@/store/tienda";
import { FotoModelo } from "./FotoModelo";
import { IcoMas, IcoMenos, IcoWhatsApp } from "./Iconos";
import { SelectorTalla } from "./SelectorTalla";

const SUELA_TXT: Record<string, string> = {
  FG: "Suela de taches para césped natural y sintético de pasto largo",
  AG: "Suela de taches cortos para césped sintético",
  TF: "Suela de goma con tachitos para grama sintética y canchas de barrio",
  IC: "Suela plana de goma para fútbol sala y cancha cubierta",
  Cancha: "Suela de goma para cancha de madera y cemento",
  Urbana: "Suela de uso diario",
};

/** Galería + selector de talla + cantidad + acciones. Se usa en la vista rápida y en /modelo/[id]. */
export function PanelCompra({ p, alAgregar, tituloComoH1 = false }: { p: Producto; alAgregar?: () => void; tituloComoH1?: boolean }) {
  const { dispatch, abrirCarrito, avisar } = useTienda();
  const [foto, setFoto] = useState(0);
  const [talla, setTalla] = useState<string | null>(null);
  const [cant, setCant] = useState(1);
  const [errorTalla, setErrorTalla] = useState(false);
  const Titulo = tituloComoH1 ? "h1" : "h2";

  const agregar = () => {
    if (!talla) return setErrorTalla(true);
    dispatch({ t: "agregar", id: p.id, talla, cantidad: cant });
    avisar(`${p.codigo} · talla ${talla} agregado`);
    alAgregar?.();
    abrirCarrito(true);
  };

  const consultaDirecta = linkWhatsApp(
    `Hola FUTPRO, quiero el ${p.codigo} (${p.sku})${talla ? ` en talla ${talla}` : ""}. ¿Está disponible?`,
  );

  return (
    <div className="grid gap-6 md:grid-cols-2 md:gap-10">
      <div>
        <div className="flex aspect-[4/5] items-center justify-center overflow-hidden rounded-2xl bg-white">
          <FotoModelo img={p.imagenes[foto]} prioridad className="h-full w-full object-contain" sizes="(min-width:768px) 45vw, 100vw" />
        </div>
        {p.imagenes.length > 1 && (
          <div className="mt-3 flex gap-2">
            {p.imagenes.map((im, i) => (
              <button
                key={im.src}
                onClick={() => setFoto(i)}
                aria-label={`Ver foto ${i + 1}`}
                className={`size-16 overflow-hidden rounded-lg border-2 bg-white ${i === foto ? "border-oro" : "border-transparent"}`}
              >
                <FotoModelo img={im} className="h-full w-full object-cover" sizes="64px" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-oro-oscuro">
            {nombreCategoria(p.categoria)} · {p.subcategoria}
          </p>
          <Titulo className="titulo mt-1 text-4xl md:text-5xl">{p.codigo}</Titulo>
          <p className="mt-1 text-sm text-ink/60">Referencia {p.sku} · Página {p.pagina} del catálogo</p>
          <p className="mt-3 text-2xl font-bold">{precioTexto(p.precio)}</p>
        </div>

        <p className="rounded-lg bg-niebla/60 px-3 py-2 text-sm">{SUELA_TXT[p.suela]}</p>
        {p.descripcion && <p className="text-sm leading-relaxed text-ink/80">{p.descripcion}</p>}

        {p.agotado ? (
          <p className="rounded-lg bg-alerta/10 px-3 py-2 text-sm font-semibold text-alerta">Agotado por ahora. Escríbenos y te avisamos cuando vuelva.</p>
        ) : (
          <>
            <SelectorTalla tallas={p.tallas} valor={talla} onChange={(t) => (setTalla(t), setErrorTalla(false))} error={errorTalla} />
            <div className="sticky bottom-0 z-10 -mx-5 flex items-center gap-3 border-t border-ink/10 bg-hueso/95 px-5 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur md:static md:mx-0 md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
              <div className="flex items-center rounded-xl border border-ink/15 bg-white">
                <button className="p-3" aria-label="Restar" onClick={() => setCant((c) => Math.max(1, c - 1))}>
                  <IcoMenos className="size-4" />
                </button>
                <span className="w-8 text-center font-semibold" aria-live="polite">{cant}</span>
                <button className="p-3" aria-label="Sumar" onClick={() => setCant((c) => Math.min(20, c + 1))}>
                  <IcoMas className="size-4" />
                </button>
              </div>
              <button className="btn-negro flex-1" onClick={agregar}>
                Agregar al carrito
              </button>
            </div>
          </>
        )}
        <a href={consultaDirecta} target="_blank" rel="noopener" className="btn-wa">
          <IcoWhatsApp /> {p.agotado ? "Avísame por WhatsApp" : "Consultar por WhatsApp"}
        </a>
        <ul className="space-y-1 text-sm text-ink/70">
          <li>✓ Confirmas tu pedido directamente con un asesor</li>
          <li>✓ ¿Dudas con la talla? Te ayudamos por WhatsApp</li>
        </ul>
      </div>
    </div>
  );
}
