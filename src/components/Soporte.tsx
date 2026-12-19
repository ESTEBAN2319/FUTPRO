"use client";

import { FAQ } from "@/lib/faq";
import { linkWhatsApp } from "@/lib/pedido";
import { useTienda } from "@/store/tienda";
import { ContenidoGuia } from "./GuiaTallas";
import { IcoWhatsApp } from "./Iconos";


export function Soporte() {
  const { setGuiaAbierta } = useTienda();
  return (
    <>
      <section id="tallas" className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-oro-oscuro">Encuentra tu talla perfecta</p>
            <h2 className="titulo mt-1 text-4xl md:text-5xl">Guía de tallas y superficies</h2>
            <p className="mt-3 text-ink/70">
              Mide tu pie, compara con la tabla y elige la suela según dónde juegas. ¿Dudas con la horma de un modelo específico? Pregúntanos con el número del catálogo.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a className="btn-wa" href={linkWhatsApp("Hola FUTPRO, necesito ayuda con mi talla. Mi pie mide ___ cm y me interesa el modelo ___")} target="_blank" rel="noopener">
                <IcoWhatsApp /> Ayuda con mi talla
              </a>
              <button className="btn-linea lg:hidden" onClick={() => setGuiaAbierta(true)}>Abrir guía</button>
            </div>
          </div>
          <div className="hidden lg:block">
            <ContenidoGuia />
          </div>
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-3xl px-4 py-14">
        <h2 className="titulo text-center text-4xl md:text-5xl">Preguntas frecuentes</h2>
        <div className="mt-8 divide-y divide-ink/10 rounded-2xl bg-white">
          {FAQ.map((f) => (
            <details key={f.p} className="group px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                {f.p}
                <span className="text-xl text-oro-oscuro transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-ink/70">{f.r}</p>
            </details>
          ))}
        </div>
      </section>

    </>
  );
}
