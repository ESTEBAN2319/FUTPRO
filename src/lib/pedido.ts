import { TIENDA } from "@/config/tienda";
import { getProducto } from "./catalogo";
import type { DatosEnvio, ItemCarrito } from "./types";

export const cop = (n: number) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);

export const precioTexto = (n: number | null) => (n == null ? "Consultar" : cop(n));

/** Totales del carrito. El envío no se calcula en la web: se coordina con el asesor por WhatsApp. */
export function resumen(items: ItemCarrito[]) {
  const lineas = items
    .map((it) => {
      const p = getProducto(it.id);
      return p ? { ...it, producto: p, total: (p.precio ?? 0) * it.cantidad } : null;
    })
    .filter((l): l is NonNullable<typeof l> => !!l);
  const pares = lineas.reduce((s, l) => s + l.cantidad, 0);
  const subtotal = lineas.reduce((s, l) => s + l.total, 0);
  const consultar = lineas.some((l) => l.producto.precio == null);
  return { lineas, pares, subtotal, consultar };
}

export function mensajeWhatsApp(items: ItemCarrito[], datos?: Partial<DatosEnvio>) {
  const r = resumen(items);
  const l: string[] = [];
  l.push(`*Nuevo pedido FUTPRO*`);
  l.push("");
  r.lineas.forEach((x, i) =>
    l.push(`${i + 1}. ${x.producto.codigo} (ref. ${x.producto.sku}) · Talla ${x.talla} · Cantidad ${x.cantidad} · ${precioTexto(x.producto.precio)}`),
  );
  l.push("");
  l.push(`Pares: ${r.pares}`);
  l.push(`*Subtotal: ${cop(r.subtotal)}*${r.consultar ? " (hay modelos con precio por confirmar)" : ""}`);
  l.push(`Envío: por confirmar`);
  if (datos?.nombre) {
    l.push("");
    l.push(`*Datos de envío*`);
    l.push(`Nombre: ${datos.nombre}`);
    if (datos.documento) l.push(`Documento: ${datos.documento}`);
    if (datos.celular) l.push(`Celular: ${datos.celular}`);
    if (datos.email) l.push(`Correo: ${datos.email}`);
    l.push(`Dirección: ${datos.direccion}${datos.barrio ? `, barrio ${datos.barrio}` : ""}`);
    l.push(`Ciudad: ${datos.ciudad}, ${datos.departamento}`);
    if (datos.notas) l.push(`Notas: ${datos.notas}`);
  }
  return l.join("\n");
}

export const linkWhatsApp = (texto: string) =>
  `https://wa.me/${TIENDA.whatsapp}?text=${encodeURIComponent(texto)}`;

export type Errores = Partial<Record<keyof DatosEnvio, string>>;

export function validarEnvio(d: DatosEnvio): Errores {
  const e: Errores = {};
  if (d.nombre.trim().split(/\s+/).length < 2) e.nombre = "Escribe nombre y apellido";
  if (!/^\d{6,11}$/.test(d.documento.replace(/\D/g, ""))) e.documento = "Documento de 6 a 11 dígitos";
  if (!/^3\d{9}$/.test(d.celular.replace(/\D/g, "").replace(/^57/, ""))) e.celular = "Celular colombiano de 10 dígitos (3XX…)";
  if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) e.email = "Correo no válido";
  if (!d.departamento) e.departamento = "Selecciona el departamento";
  if (d.ciudad.trim().length < 3) e.ciudad = "Escribe la ciudad o municipio";
  // Dirección colombiana: Calle/Carrera/Diagonal/Transversal/Avenida… + número
  if (!/^(cl|cll|calle|cra|kr|kra|cr|carrera|dg|diagonal|tv|transversal|av|avenida|ak|ac|autopista|km|vereda|mz|manzana)\.?\s*\d+/i.test(d.direccion.trim()))
    e.direccion = "Formato: Calle 10 # 20-30, Cra 7 # 45-12…";
  return e;
}
