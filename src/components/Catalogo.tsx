"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CATEGORIAS, PRODUCTOS, SUELA_ETIQUETA, buscar, nombreCategoria } from "@/lib/catalogo";
import { linkWhatsApp, precioTexto } from "@/lib/pedido";
import type { CategoriaId, Producto } from "@/lib/types";
import { useTienda } from "@/store/tienda";
import { FotoModelo } from "./FotoModelo";
import { IcoWhatsApp, IcoX } from "./Iconos";

const LOTE = 24;
type Orden = "relevancia" | "asc" | "desc" | "precio-asc" | "precio-desc";

export function Catalogo() {
  const { busqueda, setBusqueda, categoria, setCategoria } = useTienda();
  const [orden, setOrden] = useState<Orden>("relevancia");
  const [visibles, setVisibles] = useState(LOTE);

  // Filtros que llegan por URL (?cat=futbol&q=045) desde otras páginas o enlaces compartidos
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const cat = p.get("cat") as CategoriaId | null;
    if (cat && CATEGORIAS.some((c) => c.id === cat)) setCategoria(cat);
    if (p.get("q")) setBusqueda(p.get("q")!);
  }, [setCategoria, setBusqueda]);

  useEffect(() => setVisibles(LOTE), [busqueda, categoria, orden]);

  // Mantiene visible la disciplina elegida en la barra deslizable del celular
  useEffect(() => {
    const chip = document.querySelector<HTMLElement>('[data-chip-activo="true"]');
    const barra = chip?.parentElement;
    if (chip && barra) barra.scrollTo({ left: chip.offsetLeft - (barra.clientWidth - chip.clientWidth) / 2, behavior: "smooth" });
  }, [categoria]);

  const resultados = useMemo(() => {
    const base = categoria ? PRODUCTOS.filter((p) => p.categoria === categoria) : PRODUCTOS;
    let r: Producto[] = buscar(base, busqueda);
    const precio = (p: Producto) => p.precio ?? Number.MAX_SAFE_INTEGER;
    if (orden === "asc") r = [...r].sort((a, b) => a.id.localeCompare(b.id));
    if (orden === "desc") r = [...r].sort((a, b) => b.id.localeCompare(a.id));
    if (orden === "precio-asc") r = [...r].sort((a, b) => precio(a) - precio(b));
    if (orden === "precio-desc") r = [...r].sort((a, b) => precio(b) - precio(a));
    if (orden === "relevancia" && !busqueda) r = [...r].sort((a, b) => Number(b.destacado) - Number(a.destacado));
    return r;
  }, [categoria, busqueda, orden]);

  const elegir = (c: CategoriaId | null) => {
    setCategoria(c);
    // En celular, vuelve al inicio del catálogo para ver los primeros resultados
    const sec = document.getElementById("catalogo");
    if (sec && sec.getBoundingClientRect().top < 0) sec.scrollIntoView({ behavior: "smooth" });
  };
  const limpiar = () => (setBusqueda(""), setCategoria(null));

  return (
    <section id="catalogo" className="mx-auto max-w-7xl py-10 md:px-4 md:py-14" aria-labelledby="titulo-catalogo">
      <div className="flex items-end justify-between gap-4 px-4 md:px-0">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-oro-oscuro">Catálogo completo</p>
          <h2 id="titulo-catalogo" className="titulo mt-1 text-[2.4rem] md:text-5xl">
            {categoria ? nombreCategoria(categoria) : "Todos los modelos"}
          </h2>
        </div>
      </div>

      {/* Disciplina: barra fija al hacer scroll (pensada para el pulgar en celular) */}
      <div className="sticky top-[var(--alto-header)] z-20 mt-4 border-b border-ink/5 bg-hueso/95 py-3 backdrop-blur md:static md:border-0 md:bg-transparent md:py-0 md:backdrop-blur-none">
        <div className="flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:flex-wrap md:px-0" role="group" aria-label="Disciplina">
          <Chip activo={!categoria} onClick={() => elegir(null)}>Todas</Chip>
          {CATEGORIAS.map((c) => (
            <Chip key={c.id} activo={categoria === c.id} onClick={() => elegir(categoria === c.id ? null : c.id)}>
              {c.corto}
              <span className={`text-xs ${categoria === c.id ? "text-white/60" : "text-ink/40"}`}>{PRODUCTOS.filter((p) => p.categoria === c.id).length}</span>
            </Chip>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 px-4 text-sm md:px-0" aria-live="polite">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="font-semibold">{resultados.length} {resultados.length === 1 ? "modelo" : "modelos"}</span>
          {busqueda && (
            <span className="inline-flex max-w-[11rem] items-center gap-1 truncate rounded-full bg-oro/20 py-1 pl-3 pr-1 font-medium">
              <span className="truncate">“{busqueda}”</span>
              <button onClick={() => setBusqueda("")} aria-label="Quitar búsqueda" className="rounded-full p-1 hover:bg-oro/40">
                <IcoX className="size-3.5" />
              </button>
            </span>
          )}
        </div>
        <label className="flex shrink-0 items-center gap-2">
          <span className="sr-only md:not-sr-only md:text-ink/60">Ordenar</span>
          <select aria-label="Ordenar" className="rounded-lg border border-ink/15 bg-white px-2 py-2 text-sm font-medium" value={orden} onChange={(e) => setOrden(e.target.value as Orden)}>
            <option value="relevancia">Destacados</option>
            <option value="asc">Nº 001 → 318</option>
            <option value="desc">Nº 318 → 001</option>
            <option value="precio-asc">Menor precio</option>
            <option value="precio-desc">Mayor precio</option>
          </select>
        </label>
      </div>

      {resultados.length === 0 ? (
        <div className="mx-4 mt-8 rounded-2xl bg-white p-8 text-center md:mx-0 md:p-10">
          <p className="titulo text-2xl">No encontramos ese modelo</p>
          <p className="mt-2 text-ink/60">Prueba con el número del catálogo (001 a 318) o pregúntanos directamente.</p>
          <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
            <button className="btn-linea" onClick={limpiar}>Ver todo</button>
            <a className="btn-wa" target="_blank" rel="noopener" href={linkWhatsApp(`Hola FUTPRO, busco: ${busqueda}`)}>
              <IcoWhatsApp /> Preguntar por WhatsApp
            </a>
          </div>
        </div>
      ) : (
        <>
          <ul className="mt-4 grid grid-cols-2 gap-2.5 px-3 sm:gap-4 md:grid-cols-3 md:px-0 xl:grid-cols-4">
            {resultados.slice(0, visibles).map((p, i) => (
              <li key={p.id}>
                <Tarjeta p={p} prioridad={i < 4} />
              </li>
            ))}
          </ul>
          {visibles < resultados.length && (
            <div className="mt-8 flex flex-col items-center gap-2 px-4">
              <p className="text-sm text-ink/60">
                Mostrando {visibles} de {resultados.length}
              </p>
              <div className="h-1 w-48 overflow-hidden rounded-full bg-niebla">
                <div className="h-full bg-oro" style={{ width: `${(visibles / resultados.length) * 100}%` }} />
              </div>
              <button className="btn-negro mt-2 w-full sm:w-auto" onClick={() => setVisibles((v) => v + LOTE)}>
                Ver {Math.min(LOTE, resultados.length - visibles)} modelos más
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function Tarjeta({ p, prioridad }: { p: Producto; prioridad: boolean }) {
  const { setVistaRapida } = useTienda();
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-ink/5 transition md:rounded-2xl md:hover:-translate-y-0.5 md:hover:shadow-lg">
      <button onClick={() => setVistaRapida(p.id)} className="relative block aspect-[4/5] overflow-hidden bg-white active:opacity-80" aria-label={`Vista rápida ${p.codigo}`}>
        <FotoModelo img={p.imagenes[0]} prioridad={prioridad} className="h-full w-full object-contain transition duration-300 md:group-hover:scale-[1.04]" />
        {(p.categoria === "futbol" || p.categoria === "turf-sala") && (
          <span className="absolute left-2 top-2 rounded-md bg-ink px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white md:px-2 md:text-[11px]">{SUELA_ETIQUETA[p.suela]}</span>
        )}
        {p.destacado && <span className="absolute right-2 top-2 rounded-md bg-oro px-1.5 py-0.5 text-[10px] font-bold uppercase text-ink md:px-2 md:text-[11px]">Destacado</span>}
        {p.agotado && <span className="absolute inset-x-0 bottom-0 bg-ink/80 py-1 text-center text-xs font-bold uppercase text-white">Agotado</span>}
        <span className="absolute inset-x-3 bottom-3 hidden rounded-lg bg-ink/90 py-2 text-center text-xs font-bold uppercase tracking-wide text-white md:group-hover:block">
          Vista rápida
        </span>
      </button>
      <div className="flex flex-1 flex-col p-2.5 md:p-3">
        <Link href={`/modelo/${p.id}/`} className="titulo text-lg hover:text-oro-oscuro md:text-xl">
          {p.codigo}
        </Link>
        <p className="truncate text-xs text-ink/60">{p.subcategoria}</p>
        <p className="mt-auto pt-1.5 text-sm font-bold md:text-base">{precioTexto(p.precio)}</p>
      </div>
    </article>
  );
}

function Chip({ activo, onClick, children }: { activo: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={activo}
      data-chip-activo={activo}
      className={`chip h-10 shrink-0 whitespace-nowrap px-4 ${activo ? "border-ink bg-ink text-white" : "border-ink/15 bg-white hover:border-ink"}`}
    >
      {children}
    </button>
  );
}
