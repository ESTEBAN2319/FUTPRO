"use client";

import Link from "next/link";
import { useCallback } from "react";
import { getProducto } from "@/lib/catalogo";
import { useTienda } from "@/store/tienda";
import { Modal } from "./Modal";
import { PanelCompra } from "./PanelCompra";

export function VistaRapida() {
  const { vistaRapida, setVistaRapida } = useTienda();
  const p = vistaRapida ? getProducto(vistaRapida) : undefined;
  const cerrar = useCallback(() => setVistaRapida(null), [setVistaRapida]);
  return (
    <Modal abierto={!!p} onClose={cerrar} titulo="Vista rápida">
      {p && (
        <div className="p-5">
          <PanelCompra key={p.id} p={p} alAgregar={cerrar} />
          <Link href={`/modelo/${p.id}/`} onClick={cerrar} className="mt-6 inline-block text-sm font-semibold underline underline-offset-4">
            Ver ficha completa del {p.codigo} →
          </Link>
        </div>
      )}
    </Modal>
  );
}
