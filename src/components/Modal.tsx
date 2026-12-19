"use client";

import { useEffect, useRef } from "react";
import { IcoX } from "./Iconos";

/** Diálogo accesible: cierra con Esc o clic fuera, bloquea el scroll y devuelve el foco. */
export function Modal({
  abierto,
  onClose,
  titulo,
  children,
  lado = false,
  ancho = "max-w-4xl",
}: {
  abierto: boolean;
  onClose: () => void;
  titulo: string;
  children: React.ReactNode;
  lado?: boolean; // drawer lateral derecho
  ancho?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!abierto) return;
    const previo = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      previo?.focus?.();
    };
  }, [abierto, onClose]);

  if (!abierto) return null;
  return (
    <div className={`fixed inset-0 z-50 flex ${lado ? "justify-end" : "items-end justify-center sm:items-center sm:p-4"}`}>
      <div className="absolute inset-0 bg-ink/60 backdrop-blur-[2px]" onClick={onClose} aria-hidden />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        tabIndex={-1}
        className={`relative flex max-h-full flex-col bg-hueso shadow-2xl outline-none ${
          lado ? "anim-drawer h-full w-full max-w-md" : `anim-aparecer max-h-[92dvh] w-full ${ancho} rounded-t-2xl sm:rounded-2xl`
        }`}
      >
        <div className="flex items-center justify-between border-b border-ink/10 px-5 py-3">
          <p className="titulo text-xl">{titulo}</p>
          <button onClick={onClose} className="rounded-full p-2 hover:bg-niebla" aria-label="Cerrar">
            <IcoX />
          </button>
        </div>
        <div className="scroll-fino flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
