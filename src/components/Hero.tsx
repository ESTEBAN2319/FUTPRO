"use client";

import { CATEGORIAS, PRODUCTOS, getProducto } from "@/lib/catalogo";
import { linkWhatsApp } from "@/lib/pedido";
import type { Producto } from "@/lib/types";
import { useTienda } from "@/store/tienda";
import { FotoModelo } from "./FotoModelo";
import { useIrACatalogo } from "./Header";
import { IcoCamion, IcoEscudo, IcoFlecha, IcoRegla, IcoWhatsApp } from "./Iconos";

// Fotos reales del catálogo (en mano, en cancha, en tienda) para el muro de la portada.
const MURO: string[][] = [
  ["129", "178", "085", "154", "194", "131"],
  ["130", "109", "207", "157", "087", "179"],
  ["158", "210", "114", "132", "193", "153"],
];

function ColumnaMuro({ ids, duracion, reversa, desfase }: { ids: string[]; duracion: number; reversa?: boolean; desfase?: string }) {
  const { setVistaRapida } = useTienda();
  const productos = ids.map((id) => getProducto(id)).filter((p): p is Producto => !!p);
  const tarjeta = (p: Producto, copia: boolean) => (
    <button
      key={`${p.id}-${copia}`}
      onClick={() => setVistaRapida(p.id)}
      tabIndex={copia ? -1 : 0}
      aria-hidden={copia || undefined}
      aria-label={copia ? undefined : `Ver ${p.codigo}`}
      className="group relative block w-full overflow-hidden rounded-2xl bg-carbon ring-1 ring-white/10 transition hover:ring-oro"
    >
      <FotoModelo img={p.imagenes[0]} prioridad={!copia} sizes="(min-width:768px) 14vw, 30vw" className="aspect-[3/4] w-full object-cover transition duration-500 group-hover:scale-105" />
      <span className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/80 to-transparent" aria-hidden />
      <span className="titulo absolute bottom-2.5 left-3 text-sm tracking-wide text-white md:text-base">{p.codigo}</span>
    </button>
  );
  return (
    <div className={`overflow-hidden ${desfase ?? ""}`}>
      <div className={`muro-col flex flex-col gap-3 md:gap-4 ${reversa ? "muro-reversa" : ""}`} style={{ animationDuration: `${duracion}s` }}>
        {productos.map((p) => tarjeta(p, false))}
        {productos.map((p) => tarjeta(p, true))}
      </div>
    </div>
  );
}

export function Hero() {
  const irA = useIrACatalogo();
  const tallas = PRODUCTOS.flatMap((p) => p.tallas.map((t) => +t.talla));
  return (
    <section className="relative overflow-hidden bg-ink text-white">
      <div aria-hidden className="pointer-events-none absolute -left-40 top-1/3 size-[30rem] rounded-full bg-oro/10 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pt-10 md:grid-cols-[1fr_1.05fr] md:gap-8 md:pt-0">
        <div className="md:py-24">
          <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.25em] text-oro">
            <span className="h-px w-8 bg-oro" aria-hidden /> Calzado deportivo y urbano
          </p>
          <h1 className="titulo mt-5 text-[3.6rem] sm:text-7xl lg:text-[6.5rem]">
            Juega en
            <br />
            <span className="text-oro">otro nivel</span>
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-white/70">
            Guayos, sintética, sala, básquet y urbano en un solo lugar. Encuentra tu modelo por número, elige tu talla y pídelo directo por WhatsApp.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button className="btn-oro" onClick={() => irA(null)}>
              Ver catálogo <IcoFlecha className="size-4" />
            </button>
            <a className="btn border border-white/20 text-white hover:border-white/50 hover:bg-white/5" href={linkWhatsApp("Hola FUTPRO, quiero asesoría para elegir mi calzado.")} target="_blank" rel="noopener">
              <IcoWhatsApp /> Hablar con un asesor
            </a>
          </div>
          <dl className="mt-12 grid max-w-md grid-cols-3 divide-x divide-white/10 border-t border-white/10 pt-6">
            {[
              [String(PRODUCTOS.length), "modelos"],
              [String(CATEGORIAS.length), "disciplinas"],
              [`${Math.min(...tallas)}–${Math.max(...tallas)}`, "tallas"],
            ].map(([v, l]) => (
              <div key={l} className="px-4 first:pl-0">
                <dt className="sr-only">{l}</dt>
                <dd className="titulo text-3xl text-white md:text-4xl">{v}</dd>
                <dd className="text-xs uppercase tracking-wider text-white/50">{l}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Muro de producto con fotos reales */}
        <div className="muro relative -mx-4 h-[440px] md:mx-0 md:h-[680px]" aria-label="Modelos del catálogo">
          <div className="grid h-full grid-cols-3 gap-3 px-4 md:gap-4 md:px-0">
            <ColumnaMuro ids={MURO[0]} duracion={48} />
            <ColumnaMuro ids={MURO[1]} duracion={56} reversa desfase="-mt-24" />
            <ColumnaMuro ids={MURO[2]} duracion={44} desfase="mt-10" />
          </div>
        </div>
      </div>

      {/* Accesos rápidos por disciplina */}
      <div className="relative mx-auto max-w-7xl px-4 py-10">
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {CATEGORIAS.map((c) => {
            const img = getProducto(c.hero)!.imagenes[0];
            const n = PRODUCTOS.filter((p) => p.categoria === c.id).length;
            return (
              <li key={c.id}>
                <button onClick={() => irA(c.id)} className="group relative flex h-full w-full items-center gap-2.5 overflow-hidden rounded-2xl bg-carbon p-2.5 text-left md:gap-3 md:p-3 ring-1 ring-white/10 transition hover:ring-oro">
                  <span className="size-12 shrink-0 overflow-hidden rounded-lg bg-white md:size-20 md:rounded-xl">
                    <FotoModelo img={img} className="h-full w-full object-cover transition group-hover:scale-110" sizes="80px" />
                  </span>
                  <span>
                    <span className="titulo block text-lg leading-none group-hover:text-oro md:text-2xl">{c.corto}</span>
                    <span className="text-xs text-white/60">{n} modelos</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function BarraConfianza() {
  const items = [
    { i: <IcoRegla />, t: `${PRODUCTOS.length} modelos`, d: "Fútbol, sala, básquet y urbano" },
    { i: <IcoWhatsApp />, t: "Asesoría personalizada", d: "Te ayudamos con talla y suela" },
    { i: <IcoEscudo />, t: "Pedido directo", d: "Confirmas tu compra con un asesor" },
    { i: <IcoCamion />, t: "Envíos a toda Colombia", d: "Coordinamos la entrega contigo" },
  ];
  return (
    <div className="border-b border-ink/10 bg-white">
      <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-5 md:grid-cols-4">
        {items.map((x) => (
          <li key={x.t} className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-oro/15 text-oro-oscuro">{x.i}</span>
            <span>
              <span className="block text-sm font-bold">{x.t}</span>
              <span className="block text-xs text-ink/60">{x.d}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Destacados() {
  const { setVistaRapida } = useTienda();
  const lista = PRODUCTOS.filter((p) => p.destacado);
  if (!lista.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 pt-14" aria-labelledby="titulo-destacados">
      <h2 id="titulo-destacados" className="titulo text-3xl md:text-4xl">Destacados</h2>
      <ul className="scroll-fino mt-5 flex snap-x gap-4 overflow-x-auto pb-3">
        {lista.map((p) => (
          <li key={p.id} className="w-40 shrink-0 snap-start md:w-52">
            <button onClick={() => setVistaRapida(p.id)} className="group block w-full overflow-hidden rounded-2xl bg-white text-left ring-1 ring-ink/5 hover:ring-oro">
              <FotoModelo img={p.imagenes[0]} className="aspect-square w-full object-contain transition group-hover:scale-105" sizes="208px" />
              <span className="titulo block px-3 py-2 text-lg">{p.codigo}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
