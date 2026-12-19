"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { CATEGORIAS, PRODUCTOS, buscar, nombreCategoria } from "@/lib/catalogo";
import type { CategoriaId } from "@/lib/types";
import { useTienda } from "@/store/tienda";
import { FotoModelo } from "./FotoModelo";
import { IcoBolsa, IcoBuscar, IcoX } from "./Iconos";

/** Lleva al catálogo con filtros: en la home actualiza el estado; en otras páginas navega con ?cat=&q=. */
export function useIrACatalogo() {
  const pathname = usePathname();
  const router = useRouter();
  const { setCategoria, setBusqueda } = useTienda();
  return (cat: CategoriaId | null, q = "") => {
    if (pathname === "/") {
      setCategoria(cat);
      setBusqueda(q);
      document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" });
    } else {
      const p = new URLSearchParams();
      if (cat) p.set("cat", cat);
      if (q) p.set("q", q);
      router.push(`/?${p.toString()}#catalogo`);
    }
  };
}

function Buscador({ className = "" }: { className?: string }) {
  const { busqueda, setBusqueda, setVistaRapida } = useTienda();
  const irA = useIrACatalogo();
  const pathname = usePathname();
  const [texto, setTexto] = useState(busqueda);
  const [foco, setFoco] = useState(false);
  const enHome = pathname === "/";
  const valor = enHome ? busqueda : texto;
  const sugerencias = useMemo(() => (valor.trim() ? buscar(PRODUCTOS, valor).slice(0, 6) : []), [valor]);
  const inputRef = useRef<HTMLInputElement>(null);

  const cambiar = (v: string) => (enHome ? setBusqueda(v) : setTexto(v));

  return (
    <form
      role="search"
      className={`relative ${className}`}
      onSubmit={(e) => {
        e.preventDefault();
        inputRef.current?.blur();
        irA(null, valor.trim());
      }}
    >
      <IcoBuscar className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-white/50" />
      <input
        ref={inputRef}
        value={valor}
        onChange={(e) => cambiar(e.target.value)}
        onFocus={() => setFoco(true)}
        onBlur={() => setTimeout(() => setFoco(false), 150)}
        placeholder="Busca modelo, fútbol, sintética…"
        aria-label="Buscar modelo o categoría"
        className="h-10 w-full rounded-full border border-white/15 bg-white/10 pl-9 pr-9 text-base text-white sm:text-sm outline-none placeholder:text-white/40 focus:border-oro focus:bg-white/15"
      />
      {valor && (
        <button type="button" aria-label="Limpiar búsqueda" onClick={() => cambiar("")} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-white/60 hover:text-white">
          <IcoX className="size-4" />
        </button>
      )}
      {foco && sugerencias.length > 0 && (
        <ul className="anim-aparecer absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-xl bg-white text-ink shadow-2xl">
          {sugerencias.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setVistaRapida(p.id);
                  inputRef.current?.blur();
                }}
                className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-niebla"
              >
                <span className="size-10 shrink-0 overflow-hidden rounded bg-niebla">
                  <FotoModelo img={p.imagenes[0]} className="h-full w-full object-cover" sizes="40px" />
                </span>
                <span>
                  <span className="block text-sm font-bold">{p.codigo}</span>
                  <span className="block text-xs text-ink/60">{nombreCategoria(p.categoria)} · {p.subcategoria}</span>
                </span>
              </button>
            </li>
          ))}
          <li className="border-t border-ink/10">
            <button type="submit" className="w-full px-3 py-2 text-left text-xs font-semibold text-ink/70 hover:bg-niebla">
              Ver todos los resultados para “{valor}” →
            </button>
          </li>
        </ul>
      )}
    </form>
  );
}

export function Header() {
  const { pares, abrirCarrito } = useTienda();
  const irA = useIrACatalogo();
  return (
    <header className="sticky top-0 z-40 bg-ink/95 text-white backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-2.5">
        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="FUTPRO inicio">
          <img src="/brand/logo.webp" alt="FUTPRO.CO" width={48} height={45} className="h-10 w-auto" />
        </Link>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Disciplinas">
          {CATEGORIAS.map((c) => (
            <button key={c.id} onClick={() => irA(c.id)} className="rounded-full px-3 py-1.5 text-sm font-semibold text-white/80 hover:bg-white/10 hover:text-white">
              {c.corto}
            </button>
          ))}
        </nav>
        <Buscador className="ml-auto hidden w-full max-w-sm sm:block" />
        <button
          onClick={() => abrirCarrito(true)}
          className="relative ml-auto rounded-full p-2 hover:bg-white/10 sm:ml-0"
          aria-label={`Abrir carrito, ${pares} ${pares === 1 ? "par" : "pares"}`}
        >
          <IcoBolsa className="size-6" />
          {pares > 0 && (
            <span className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-oro px-1 text-xs font-bold text-ink">{pares}</span>
          )}
        </button>
      </div>
      <div className="px-4 pb-2.5 sm:hidden">
        <Buscador />
      </div>
    </header>
  );
}
