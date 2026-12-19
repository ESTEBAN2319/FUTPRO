export type CategoriaId = "futbol" | "turf-sala" | "basquet" | "urbano";
export type Suela = "FG" | "AG" | "TF" | "IC" | "Cancha" | "Urbana";

export interface TallaStock {
  talla: string; // EU
  stock: boolean;
}

export interface ImagenProducto {
  src: string; // WebP
  avif: string | null;
  w: number;
  h: number;
  alt: string;
}

/** Registro de data/catalogo.json (generado por scripts/extraer_catalogo.py y editable a mano). */
export interface Producto {
  id: string; // "045"
  sku: string; // "FP-045"
  codigo: string; // "MODELO 045"
  nombre: string;
  categoria: CategoriaId;
  subcategoria: string;
  suela: Suela;
  colores: string[];
  tallas: TallaStock[];
  precio: number | null; // COP; null = "Consultar"
  imagenes: ImagenProducto[];
  og: string;
  destacado: boolean;
  agotado: boolean;
  descripcion: string;
  pagina: number; // página en el PDF original
}

export interface ItemCarrito {
  id: string;
  talla: string;
  cantidad: number;
}

export interface DatosEnvio {
  nombre: string;
  documento: string;
  celular: string;
  email: string;
  departamento: string;
  ciudad: string;
  direccion: string;
  barrio: string;
  notas: string;
}
