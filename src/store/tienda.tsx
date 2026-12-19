"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from "react";
import type { CategoriaId, ItemCarrito } from "@/lib/types";

type Accion =
  | { t: "agregar"; id: string; talla: string; cantidad?: number }
  | { t: "cantidad"; id: string; talla: string; cantidad: number }
  | { t: "talla"; id: string; talla: string; nueva: string }
  | { t: "quitar"; id: string; talla: string }
  | { t: "vaciar" }
  | { t: "cargar"; items: ItemCarrito[] };

function reducer(items: ItemCarrito[], a: Accion): ItemCarrito[] {
  const igual = (i: ItemCarrito, id: string, talla: string) => i.id === id && i.talla === talla;
  switch (a.t) {
    case "agregar": {
      const ex = items.find((i) => igual(i, a.id, a.talla));
      if (ex) return items.map((i) => (i === ex ? { ...i, cantidad: Math.min(i.cantidad + (a.cantidad ?? 1), 20) } : i));
      return [...items, { id: a.id, talla: a.talla, cantidad: a.cantidad ?? 1 }];
    }
    case "cantidad":
      return a.cantidad <= 0
        ? items.filter((i) => !igual(i, a.id, a.talla))
        : items.map((i) => (igual(i, a.id, a.talla) ? { ...i, cantidad: Math.min(a.cantidad, 20) } : i));
    case "talla": {
      const origen = items.find((i) => igual(i, a.id, a.talla));
      if (!origen || a.nueva === a.talla) return items;
      const destino = items.find((i) => igual(i, a.id, a.nueva));
      const resto = items.filter((i) => i !== origen && i !== destino);
      return [...resto, { id: a.id, talla: a.nueva, cantidad: origen.cantidad + (destino?.cantidad ?? 0) }];
    }
    case "quitar":
      return items.filter((i) => !igual(i, a.id, a.talla));
    case "vaciar":
      return [];
    case "cargar":
      return a.items;
  }
}

interface Ctx {
  items: ItemCarrito[];
  pares: number;
  dispatch: (a: Accion) => void;
  carritoAbierto: boolean;
  abrirCarrito: (v?: boolean) => void;
  vistaRapida: string | null;
  setVistaRapida: (id: string | null) => void;
  guiaAbierta: boolean;
  setGuiaAbierta: (v: boolean) => void;
  busqueda: string;
  setBusqueda: (q: string) => void;
  categoria: CategoriaId | null;
  setCategoria: (c: CategoriaId | null) => void;
  aviso: string | null;
  avisar: (m: string) => void;
}

const TiendaCtx = createContext<Ctx | null>(null);
const KEY = "futpro:carrito:v1";

export function TiendaProvider({ children }: { children: React.ReactNode }) {
  const [items, dispatch] = useReducer(reducer, []);
  const [listo, setListo] = useState(false);
  const [carritoAbierto, setCarrito] = useState(false);
  const [vistaRapida, setVistaRapida] = useState<string | null>(null);
  const [guiaAbierta, setGuiaAbierta] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [categoria, setCategoria] = useState<CategoriaId | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) dispatch({ t: "cargar", items: JSON.parse(raw) });
    } catch {}
    setListo(true);
  }, []);
  useEffect(() => {
    if (listo) localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, listo]);

  const abrirCarrito = useCallback((v = true) => setCarrito(v), []);
  const avisar = useCallback((m: string) => {
    setAviso(m);
    window.setTimeout(() => setAviso((x) => (x === m ? null : x)), 2600);
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      items,
      pares: items.reduce((s, i) => s + i.cantidad, 0),
      dispatch,
      carritoAbierto,
      abrirCarrito,
      vistaRapida,
      setVistaRapida,
      guiaAbierta,
      setGuiaAbierta,
      busqueda,
      setBusqueda,
      categoria,
      setCategoria,
      aviso,
      avisar,
    }),
    [items, carritoAbierto, abrirCarrito, vistaRapida, guiaAbierta, busqueda, categoria, aviso, avisar],
  );
  return <TiendaCtx.Provider value={value}>{children}</TiendaCtx.Provider>;
}

export function useTienda() {
  const c = useContext(TiendaCtx);
  if (!c) throw new Error("useTienda fuera de TiendaProvider");
  return c;
}
