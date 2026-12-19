"use client";

import Link from "next/link";
import { TIENDA } from "@/config/tienda";
import { CATEGORIAS } from "@/lib/catalogo";
import { linkWhatsApp } from "@/lib/pedido";
import { TiendaProvider, useTienda } from "@/store/tienda";
import { Carrito } from "./Carrito";
import { ModalGuiaTallas } from "./GuiaTallas";
import { Header, useIrACatalogo } from "./Header";
import { IcoWhatsApp } from "./Iconos";
import { VistaRapida } from "./VistaRapida";

/** Envoltorio común: estado, header, footer, carrito, modales y botón flotante de WhatsApp. */
export function Estructura({ children }: { children: React.ReactNode }) {
  return (
    <TiendaProvider>
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[60] focus:rounded focus:bg-oro focus:px-3 focus:py-2">
        Saltar al contenido
      </a>
      <Header />
      <main id="contenido">{children}</main>
      <Footer />
      <Carrito />
      <VistaRapida />
      <ModalGuiaTallas />
      <BotonWhatsApp />
      <Aviso />
    </TiendaProvider>
  );
}

function BotonWhatsApp() {
  const { pares, abrirCarrito } = useTienda();
  return (
    <div className="fixed bottom-4 right-4 z-30 flex flex-col items-end gap-2">
      {pares > 0 && (
        <div className="md:hidden">
          <button onClick={() => abrirCarrito(true)} className="btn-negro rounded-full shadow-xl ring-1 ring-white/20">
            Ver carrito ({pares})
          </button>
        </div>
      )}
      <a
        href={linkWhatsApp("Hola FUTPRO, tengo una pregunta sobre el catálogo.")}
        target="_blank"
        rel="noopener"
        aria-label="Escríbenos por WhatsApp"
        className="grid size-14 place-items-center rounded-full bg-[#1faa53] text-white shadow-xl transition hover:scale-105"
      >
        <IcoWhatsApp className="size-7" />
      </a>
    </div>
  );
}

function Aviso() {
  const { aviso } = useTienda();
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-20 z-[60] flex justify-center px-4">
      {aviso && <p className="anim-aparecer rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white shadow-xl">✓ {aviso}</p>}
    </div>
  );
}

function Footer() {
  const irA = useIrACatalogo();
  return (
    <footer className="bg-carbon text-white/70">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <img src="/brand/logo.webp" alt="FUTPRO.CO" width={64} height={60} className="h-14 w-auto" loading="lazy" />
          <p className="mt-3 text-sm">{TIENDA.eslogan}.</p>
        </div>
        <div>
          <p className="titulo text-lg text-white">Catálogo</p>
          <ul className="mt-3 space-y-1.5 text-sm">
            {CATEGORIAS.map((c) => (
              <li key={c.id}><button onClick={() => irA(c.id)} className="hover:text-oro">{c.nombre}</button></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="titulo text-lg text-white">Ayuda</p>
          <ul className="mt-3 space-y-1.5 text-sm">
            <li><Link href="/#tallas" className="hover:text-oro">Guía de tallas</Link></li>
            <li><Link href="/#faq" className="hover:text-oro">Preguntas frecuentes</Link></li>
          </ul>
        </div>
        <div>
          <p className="titulo text-lg text-white">Contacto</p>
          <ul className="mt-3 space-y-1.5 text-sm">
            <li><a href={linkWhatsApp("Hola FUTPRO")} target="_blank" rel="noopener" className="hover:text-oro">WhatsApp</a></li>
            <li><a href={`mailto:${TIENDA.email}`} className="hover:text-oro">{TIENDA.email}</a></li>
            <li><a href={TIENDA.instagram} target="_blank" rel="noopener" className="hover:text-oro">Instagram</a></li>
          </ul>
        </div>
      </div>
      <p className="border-t border-white/10 py-5 text-center text-xs text-white/40">
        © {new Date().getFullYear()} FUTPRO.CO · Precios en pesos colombianos (COP).
      </p>
    </footer>
  );
}
