"use client";

import type { TallaStock } from "@/lib/types";
import { useTienda } from "@/store/tienda";
import { IcoRegla } from "./Iconos";

export function SelectorTalla({
  tallas,
  valor,
  onChange,
  error,
}: {
  tallas: TallaStock[];
  valor: string | null;
  onChange: (t: string) => void;
  error?: boolean;
}) {
  const { setGuiaAbierta } = useTienda();
  return (
    <fieldset>
      <div className="mb-2 flex items-center justify-between">
        <legend className="text-sm font-semibold">
          Talla {valor && <span className="text-ink/60">· {valor}</span>}
        </legend>
        <button type="button" onClick={() => setGuiaAbierta(true)} className="inline-flex items-center gap-1 text-xs font-semibold text-ink/70 underline underline-offset-2 hover:text-ink">
          <IcoRegla className="size-4" /> Guía de tallas
        </button>
      </div>
      <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label="Talla">
        {tallas.map((t) => {
          const activo = valor === t.talla;
          return (
            <button
              key={t.talla}
              type="button"
              role="radio"
              aria-checked={activo}
              disabled={!t.stock}
              onClick={() => onChange(t.talla)}
              className={`h-11 rounded-lg border text-sm font-semibold transition ${
                activo
                  ? "border-ink bg-ink text-white"
                  : t.stock
                    ? "border-ink/15 bg-white hover:border-ink"
                    : "cursor-not-allowed border-ink/10 bg-niebla/50 text-ink/30 line-through"
              }`}
            >
              {t.talla}
            </button>
          );
        })}
      </div>
      {error && <p className="mt-2 text-sm font-medium text-alerta">Elige una talla para continuar</p>}
    </fieldset>
  );
}
