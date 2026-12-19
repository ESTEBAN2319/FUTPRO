"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CATEGORIAS, PRODUCTOS, SUELA_ETIQUETA, buscar, nombreCategoria, subcategorias, tallasDisponibles } from "@/lib/catalogo";
import { linkWhatsApp, precioTexto } from "@/lib/pedido";
import type { CategoriaId, Producto } from "@/lib/types";
import { useTienda } from "@/store/tienda";
import { FotoModelo } from "./FotoModelo";
import { IcoWhatsApp, IcoX } from "./Iconos";

const LOTE = 24;
type Orden = "relevancia" | "asc" | "desc" | "precio-asc" | "precio-desc";

export function Catalogo() {
  const { busqueda, setBusqueda, categoria, setCategoria } = useTienda();
  const [sub, setSub] = useState<string | null>(null);
  const [talla, setTalla] = useState<string | null>(null);
  const [orden, setOrden] = useState<Orden>("relevancia");
  const [visibles, setVisibles] = useState(LOTE);

  // Filtros que llegan por URL (?cat=futbol&q=045) desde otras páginas o enlaces compartidos
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const cat = p.get("cat") as CategoriaId | null;
    if (cat && CATEGORIAS.some((c) => c.id === cat)) setCategoria(cat);
    if (p.get("q")) setBusqueda(p.get("q")!);
    if (p.get("talla")) setTalla(p.get("talla"));
  }, [setCategoria, setBusqueda]);

  // Al cambiar filtros: reinicia paginación y subcategoría inválida
  useEffect(() => setVisibles(LOTE), [busqueda, categoria, sub, talla, orden]);
  useEffect(() => setSub(null), [categoria]);

  const porCategoria = useMemo(() => (categoria ? PRODUCTOS.filter((p) => p.categoria === categoria) : PRODUCTOS), [categoria]);
  const resultados = useMemo(() => {
    let r: Producto[] = buscar(porCategoria, busqueda);
    if (sub) r = r.filter((p) => p.subcategoria === sub);
    if (talla) r = r.filter((p) => p.tallas.some((t) => t.talla === talla && t.stock));
    const precio = (p: Producto) => p.precio ?? Number.MAX_SAFE_INTEGER;
    if (orden === "asc") r = [...r].sort((a, b) => a.id.localeCompare(b.id));
    if (orden === "desc") r = [...r].sort((a, b) => b.id.localeCompare(a.id));
    if (orden === "precio-asc") r = [...r].sort((a, b) => precio(a) - precio(b));
    if (orden === "precio-desc") r = [...r].sort((a, b) => precio(b) - precio(a));
    if (orden === "relevancia" && !busqueda) r = [...r].sort((a, b) => Number(b.destacado) - Number(a.destacado));
    return r;
  }, [porCategoria, busqueda, sub, talla, orden]);

  const subs = useMemo(() => subcategorias(categoria), [categoria]);
  const tallas = useMemo(() => tallasDisponibles(porCategoria), [porCategoria]);
  const hayFiltros = !!(busqueda || categoria || sub || talla);
  const limpiar = () => (setBusqueda(""), setCategoria(null), setSub(null), setTalla(null));

  return (
    <section id="catalogo" className="mx-auto max-w-7xl px-4 py-14" aria-labelledby="titulo-catalogo">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-oro-oscuro">Catálogo completo</p>
          <h2 id="titulo-catalogo" className="titulo mt-1 text-4xl md:text-5xl">
            {categoria ? nombreCategoria(categoria) : "Todos los modelos"}
          </h2>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <span className="text-ink/60">Ordenar</span>
          <select className="rounded-lg border border-ink/15 bg-white px-3 py-2 font-medium" value={orden} onChange={(e) => setOrden(e.target.value as Orden)}>
            <option value="relevancia">Destacados primero</option>
            <option value="asc">Modelo 001 → 318</option>
            <option value="desc">Modelo 318 → 001</option>
            <option value="precio-asc">Precio: menor a mayor</option>
            <option value="precio-desc">Precio: mayor a menor</option>
          </select>
        </label>
      </div>

      {/* Filtros */}
      <div className="mt-6 space-y-3">
        <FilaChips etiqueta="Disciplina">
          <Chip activo={!categoria} onClick={() => setCategoria(null)}>Todas ({PRODUCTOS.length})</Chip>
          {CATEGORIAS.map((c) => (
            <Chip key={c.id} activo={categoria === c.id} onClick={() => setCategoria(categoria === c.id ? null : c.id)}>
              {c.corto} ({PRODUCTOS.filter((p) => p.categoria === c.id).length})
            </Chip>
          ))}
        </FilaChips>
        {subs.length > 1 && (
          <FilaChips etiqueta="Tipo">
            {subs.map((s) => (
              <Chip key={s} activo={sub === s} onClick={() => setSub(sub === s ? null : s)} suave>{s}</Chip>
            ))}
          </FilaChips>
        )}
        <FilaChips etiqueta="Talla">
          {tallas.map((t) => (
            <Chip key={t} activo={talla === t} onClick={() => setTalla(talla === t ? null : t)} suave>{t}</Chip>
          ))}
        </FilaChips>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 text-sm" aria-live="polite">
        <span className="font-semibold">{resultados.length} {resultados.length === 1 ? "modelo" : "modelos"}</span>
        {busqueda && <Etiqueta onX={() => setBusqueda("")}>“{busqueda}”</Etiqueta>}
        {sub && <Etiqueta onX={() => setSub(null)}>{sub}</Etiqueta>}
        {talla && <Etiqueta onX={() => setTalla(null)}>Talla {talla}</Etiqueta>}
        {hayFiltros && (
          <button onClick={limpiar} className="ml-1 text-ink/60 underline underline-offset-2 hover:text-ink">Limpiar filtros</button>
        )}
      </div>

      {resultados.length === 0 ? (
        <div className="mt-10 rounded-2xl bg-white p-10 text-center">
          <p className="titulo text-2xl">No encontramos ese modelo</p>
          <p className="mt-2 text-ink/60">Prueba con el número del catálogo (001 a 318) o pregúntanos directamente.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button className="btn-linea" onClick={limpiar}>Ver todo</button>
            <a className="btn-wa" target="_blank" rel="noopener" href={linkWhatsApp(`Hola FUTPRO, busco: ${busqueda}`)}>
              <IcoWhatsApp /> Preguntar por WhatsApp
            </a>
          </div>
        </div>
      ) : (
        <>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
            {resultados.slice(0, visibles).map((p, i) => (
              <li key={p.id}>
                <Tarjeta p={p} prioridad={i < 4} />
              </li>
            ))}
          </ul>
          {visibles < resultados.length && (
            <div className="mt-10 flex flex-col items-center gap-2">
              <p className="text-sm text-ink/60">
                Mostrando {visibles} de {resultados.length}
              </p>
              <div className="h-1 w-48 overflow-hidden rounded-full bg-niebla">
                <div className="h-full bg-oro" style={{ width: `${(visibles / resultados.length) * 100}%` }} />
              </div>
              <button className="btn-negro mt-2" onClick={() => setVisibles((v) => v + LOTE)}>
                Cargar {Math.min(LOTE, resultados.length - visibles)} más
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
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-ink/5 transition hover:-translate-y-0.5 hover:shadow-lg">
      <button onClick={() => setVistaRapida(p.id)} className="relative block aspect-[4/5] overflow-hidden bg-white" aria-label={`Vista rápida ${p.codigo}`}>
        <FotoModelo img={p.imagenes[0]} prioridad={prioridad} className="h-full w-full object-contain transition duration-300 group-hover:scale-[1.04]" />
        <span className="absolute left-2 top-2 rounded-md bg-ink px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">{SUELA_ETIQUETA[p.suela]}</span>
        {p.destacado && <span className="absolute right-2 top-2 rounded-md bg-oro px-2 py-0.5 text-[11px] font-bold uppercase text-ink">Destacado</span>}
        {p.agotado && <span className="absolute inset-x-0 bottom-0 bg-ink/80 py-1 text-center text-xs font-bold uppercase text-white">Agotado</span>}
        <span className="absolute inset-x-3 bottom-3 hidden rounded-lg bg-ink/90 py-2 text-center text-xs font-bold uppercase tracking-wide text-white group-hover:block">
          Vista rápida
        </span>
      </button>
      <div className="flex flex-1 flex-col p-3">
        <Link href={`/modelo/${p.id}/`} className="titulo text-xl hover:text-oro-oscuro">
          {p.codigo}
        </Link>
        <p className="text-xs text-ink/60">{p.subcategoria}</p>
        <p className="mt-auto pt-2 font-bold">{precioTexto(p.precio)}</p>
      </div>
    </article>
  );
}

function FilaChips({ etiqueta, children }: { etiqueta: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-20 shrink-0 text-xs font-bold uppercase tracking-wide text-ink/50">{etiqueta}</span>
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">{children}</div>
    </div>
  );
}

function Chip({ activo, onClick, children, suave }: { activo: boolean; onClick: () => void; children: React.ReactNode; suave?: boolean }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={activo}
      className={`chip shrink-0 whitespace-nowrap ${
        activo ? "border-ink bg-ink text-white" : suave ? "border-ink/10 bg-white hover:border-ink/40" : "border-ink/15 bg-white hover:border-ink"
      }`}
    >
      {children}
    </button>
  );
}

function Etiqueta({ children, onX }: { children: React.ReactNode; onX: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-oro/20 py-1 pl-3 pr-1 font-medium">
      {children}
      <button onClick={onX} aria-label="Quitar filtro" className="rounded-full p-0.5 hover:bg-oro/40">
        <IcoX className="size-3.5" />
      </button>
    </span>
  );
}
