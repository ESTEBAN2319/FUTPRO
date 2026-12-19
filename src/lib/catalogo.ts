import data from "@data/catalogo.json";
import type { CategoriaId, Producto } from "./types";

export const PRODUCTOS = data as Producto[];

export const CATEGORIAS: { id: CategoriaId; nombre: string; corto: string; descripcion: string; hero: string }[] = [
  { id: "futbol", nombre: "Fútbol campo", corto: "Fútbol", descripcion: "Guayos de taches para césped natural y sintético", hero: "003" },
  { id: "turf-sala", nombre: "Sintética y sala", corto: "Sintética / Sala", descripcion: "Para grama sintética y cancha cubierta", hero: "087" },
  { id: "basquet", nombre: "Básquet", corto: "Básquet", descripcion: "Amortiguación y soporte para la duela", hero: "047" },
  { id: "urbano", nombre: "Urbano", corto: "Urbano", descripcion: "Casual, running y clásicos del día a día", hero: "194" },
];

/** Etiqueta corta en español para el tipo de suela. */
export const SUELA_ETIQUETA: Record<string, string> = {
  FG: "Taches", AG: "Taches", TF: "Sintética", IC: "Sala", Cancha: "Básquet", Urbana: "Urbano",
};

export const nombreCategoria = (id: CategoriaId) => CATEGORIAS.find((c) => c.id === id)?.nombre ?? id;

export function getProducto(id: string) {
  return PRODUCTOS.find((p) => p.id === id);
}

export function subcategorias(cat?: CategoriaId | null) {
  const set = new Set<string>();
  PRODUCTOS.forEach((p) => (!cat || p.categoria === cat) && set.add(p.subcategoria));
  return [...set];
}

export function tallasDisponibles(lista: Producto[]) {
  const set = new Set<string>();
  lista.forEach((p) => p.tallas.forEach((t) => t.stock && set.add(t.talla)));
  return [...set].sort((a, b) => parseFloat(a) - parseFloat(b));
}

const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

const SINONIMOS: Record<string, CategoriaId> = {
  futbol: "futbol", campo: "futbol", botin: "futbol", botines: "futbol", guayos: "futbol", guayo: "futbol", fg: "futbol", tacos: "futbol", taches: "futbol", tache: "futbol",
  turf: "turf-sala", tf: "turf-sala", sala: "turf-sala", futsal: "turf-sala", microfutbol: "turf-sala", ic: "turf-sala", sintetica: "turf-sala", grama: "turf-sala",
  basquet: "basquet", basket: "basquet", baloncesto: "basquet", basketball: "basquet",
  urbano: "urbano", urbana: "urbano", lifestyle: "urbano", tenis: "urbano", running: "urbano", casual: "urbano",
};

/**
 * Búsqueda instantánea: acepta "MODELO 045", "045", "45", "318", "FP-045",
 * nombres de categoría/sinónimos ("guayos", "futsal", "básquet") o subcategoría ("mules").
 */
export function buscar(lista: Producto[], q: string): Producto[] {
  const t = norm(q);
  if (!t) return lista;
  const num = t.replace(/^(modelo|mod|fp-?|#)\s*/, "").match(/^\d{1,3}$/);
  if (num) {
    const code = num[0].padStart(3, "0");
    const exacto = lista.filter((p) => p.id === code);
    // "4" o "04" también sugieren 004, 040–049… útil mientras se escribe
    const prefijo = lista.filter((p) => p.id !== code && p.id.replace(/^0+/, "").startsWith(num[0].replace(/^0+/, "")));
    return [...exacto, ...prefijo];
  }
  const palabras = t.split(/\s+/);
  return lista.filter((p) => {
    const texto = norm(`${p.codigo} ${p.nombre} ${p.subcategoria} ${p.suela} ${p.colores.join(" ")} ${nombreCategoria(p.categoria)}`);
    return palabras.every((w) => texto.includes(w) || SINONIMOS[w] === p.categoria);
  });
}
