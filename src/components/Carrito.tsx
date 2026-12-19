"use client";

import { useCallback, useEffect, useState } from "react";
import { DEPARTAMENTOS, WOMPI } from "@/config/tienda";
import { cop, linkWhatsApp, mensajeWhatsApp, resumen, validarEnvio, type Errores } from "@/lib/pedido";
import type { DatosEnvio } from "@/lib/types";
import { pagarConWompi } from "@/lib/wompi";
import { useTienda } from "@/store/tienda";
import { FotoModelo } from "./FotoModelo";
import { IcoBolsa, IcoMas, IcoMenos, IcoWhatsApp, IcoX } from "./Iconos";
import { Modal } from "./Modal";

const VACIO: DatosEnvio = { nombre: "", documento: "", celular: "", email: "", departamento: "", ciudad: "", direccion: "", barrio: "", notas: "" };
const KEY_DATOS = "futpro:envio:v1";

export function Carrito() {
  const { items, dispatch, carritoAbierto, abrirCarrito } = useTienda();
  const [paso, setPaso] = useState<"bolsa" | "envio">("bolsa");
  const [datos, setDatos] = useState<DatosEnvio>(VACIO);
  const [errores, setErrores] = useState<Errores>({});
  const [pagando, setPagando] = useState(false);
  const cerrar = useCallback(() => (abrirCarrito(false), setPaso("bolsa")), [abrirCarrito]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY_DATOS);
      if (raw) setDatos({ ...VACIO, ...JSON.parse(raw) });
    } catch {}
  }, []);

  const r = resumen(items);
  const set = (k: keyof DatosEnvio) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setDatos((d) => ({ ...d, [k]: e.target.value }));
    setErrores((x) => ({ ...x, [k]: undefined }));
  };

  const validar = () => {
    const e = validarEnvio(datos);
    setErrores(e);
    if (Object.keys(e).length) return false;
    localStorage.setItem(KEY_DATOS, JSON.stringify({ ...datos, notas: "" }));
    return true;
  };

  const pedirWhatsApp = () => {
    if (!validar()) return;
    window.open(linkWhatsApp(mensajeWhatsApp(items, datos)), "_blank", "noopener");
  };
  const pagarLinea = async () => {
    if (!validar()) return;
    setPagando(true);
    try {
      await pagarConWompi(r.subtotal, datos);
    } catch (e) {
      alert((e as Error).message);
      setPagando(false);
    }
  };

  const campo = (k: keyof DatosEnvio, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold">{label}</span>
      <input className={`campo ${errores[k] ? "border-alerta" : ""}`} value={datos[k]} onChange={set(k)} aria-invalid={!!errores[k]} {...props} />
      {errores[k] && <span className="mt-1 block text-xs text-alerta">{errores[k]}</span>}
    </label>
  );

  return (
    <Modal abierto={carritoAbierto} onClose={cerrar} titulo={paso === "bolsa" ? `Tu carrito (${r.pares})` : "Datos de envío"} lado>
      {items.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
          <IcoBolsa className="size-12 text-ink/30" />
          <p className="font-semibold">Tu carrito está vacío</p>
          <p className="text-sm text-ink/60">Busca por número de modelo (ej. “045”) o explora por disciplina.</p>
          <button className="btn-negro" onClick={cerrar}>Seguir comprando</button>
        </div>
      ) : paso === "bolsa" ? (
        <div className="flex min-h-full flex-col">
          <ul className="flex-1 divide-y divide-ink/10 px-5">
            {r.lineas.map((l) => (
              <li key={`${l.id}-${l.talla}`} className="flex gap-3 py-4">
                <div className="size-20 shrink-0 overflow-hidden rounded-lg bg-white">
                  <FotoModelo img={l.producto.imagenes[0]} className="h-full w-full object-cover" sizes="80px" />
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold">{l.producto.codigo}</p>
                      <p className="text-xs text-ink/60">{l.producto.subcategoria}</p>
                    </div>
                    <button aria-label="Quitar" className="p-1 text-ink/50 hover:text-alerta" onClick={() => dispatch({ t: "quitar", id: l.id, talla: l.talla })}>
                      <IcoX className="size-4" />
                    </button>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <select
                      aria-label="Talla"
                      className="rounded-md border border-ink/15 bg-white px-2 py-1.5 text-base sm:text-sm"
                      value={l.talla}
                      onChange={(e) => dispatch({ t: "talla", id: l.id, talla: l.talla, nueva: e.target.value })}
                    >
                      {l.producto.tallas.filter((t) => t.stock || t.talla === l.talla).map((t) => (
                        <option key={t.talla} value={t.talla}>Talla {t.talla}</option>
                      ))}
                    </select>
                    <div className="flex items-center rounded-md border border-ink/15 bg-white">
                      <button className="p-1.5" aria-label="Restar" onClick={() => dispatch({ t: "cantidad", id: l.id, talla: l.talla, cantidad: l.cantidad - 1 })}>
                        <IcoMenos className="size-3.5" />
                      </button>
                      <span className="w-6 text-center text-sm font-semibold">{l.cantidad}</span>
                      <button className="p-1.5" aria-label="Sumar" onClick={() => dispatch({ t: "cantidad", id: l.id, talla: l.talla, cantidad: l.cantidad + 1 })}>
                        <IcoMas className="size-3.5" />
                      </button>
                    </div>
                    <span className="ml-auto text-sm font-semibold">{l.producto.precio == null ? "Consultar" : cop(l.total)}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="sticky bottom-0 space-y-3 border-t border-ink/10 bg-hueso p-5">
            <Totales r={r} />
            <button className="btn-negro w-full" onClick={() => setPaso("envio")}>Continuar con el pedido</button>
            <a className="btn-wa w-full" href={linkWhatsApp(mensajeWhatsApp(items))} target="_blank" rel="noopener">
              <IcoWhatsApp /> Enviar carrito por WhatsApp
            </a>
          </div>
        </div>
      ) : (
        <form className="space-y-3 p-5" onSubmit={(e) => (e.preventDefault(), pedirWhatsApp())} noValidate>
          <button type="button" className="text-sm font-semibold underline" onClick={() => setPaso("bolsa")}>← Volver al carrito</button>
          {campo("nombre", "Nombre y apellido *", { autoComplete: "name" })}
          <div className="grid grid-cols-2 gap-3">
            {campo("documento", "Cédula / NIT *", { inputMode: "numeric" })}
            {campo("celular", "Celular *", { inputMode: "tel", autoComplete: "tel", placeholder: "300 123 4567" })}
          </div>
          {campo("email", "Correo (opcional)", { type: "email", autoComplete: "email" })}
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold">Departamento *</span>
              <select className={`campo ${errores.departamento ? "border-alerta" : ""}`} value={datos.departamento} onChange={set("departamento")}>
                <option value="">Selecciona…</option>
                {DEPARTAMENTOS.map((d) => <option key={d}>{d}</option>)}
              </select>
              {errores.departamento && <span className="mt-1 block text-xs text-alerta">{errores.departamento}</span>}
            </label>
            {campo("ciudad", "Ciudad / municipio *", { autoComplete: "address-level2" })}
          </div>
          {campo("direccion", "Dirección *", { autoComplete: "street-address", placeholder: "Calle 10 # 20-30 apto 401" })}
          {campo("barrio", "Barrio")}
          <label className="block">
            <span className="mb-1 block text-xs font-semibold">Notas</span>
            <textarea className="campo" rows={2} value={datos.notas} onChange={set("notas")} placeholder="Horario de entrega, punto de referencia…" />
          </label>
          <Totales r={r} />
          <button type="submit" className="btn-wa w-full"><IcoWhatsApp /> Confirmar pedido por WhatsApp</button>
          {WOMPI.habilitado && (
            <button type="button" className="btn-oro w-full" disabled={pagando || r.consultar} onClick={pagarLinea}>
              {pagando ? "Redirigiendo…" : "Pagar en línea"}
            </button>
          )}
        </form>
      )}
    </Modal>
  );
}

function Totales({ r }: { r: ReturnType<typeof resumen> }) {
  return (
    <dl className="space-y-1 text-sm">
      <div className="flex justify-between text-base font-bold">
        <dt>Subtotal ({r.pares} {r.pares === 1 ? "par" : "pares"})</dt>
        <dd>{cop(r.subtotal)}</dd>
      </div>
      <p className="text-xs text-ink/55">El costo de envío te lo confirmamos por WhatsApp según tu ciudad.</p>
      {r.consultar && <p className="text-xs text-ink/55">Algunos modelos tienen precio por confirmar.</p>}
    </dl>
  );
}
