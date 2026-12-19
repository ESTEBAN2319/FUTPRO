"use client";

import { useTienda } from "@/store/tienda";
import { Modal } from "./Modal";

// Equivalencias orientativas. ⚠️ Validar con la horma real de cada referencia.
export const TABLA_TALLAS = [
  { eu: "35", cm: "22.5", us: "4.5 hombre / 6 mujer" },
  { eu: "36", cm: "23", us: "5 hombre / 6.5 mujer" },
  { eu: "37", cm: "23.5", us: "5.5 hombre / 7 mujer" },
  { eu: "38", cm: "24", us: "6 hombre / 7.5 mujer" },
  { eu: "39", cm: "25", us: "6.5 hombre / 8 mujer" },
  { eu: "40", cm: "25.5", us: "7 hombre / 8.5 mujer" },
  { eu: "41", cm: "26", us: "8 hombre / 9.5 mujer" },
  { eu: "42", cm: "26.5", us: "8.5 hombre / 10 mujer" },
  { eu: "43", cm: "27.5", us: "9.5 hombre / 11 mujer" },
  { eu: "44", cm: "28", us: "10 hombre / 11.5 mujer" },
  { eu: "45", cm: "29", us: "11 hombre" },
  { eu: "46", cm: "29.5", us: "12 hombre" },
];

export const SUPERFICIES = [
  { suela: "FG", nombre: "Taches – terreno firme", uso: "Césped natural firme. Funciona en sintético de pasto largo.", evita: "Concreto y grama muy dura" },
  { suela: "AG", nombre: "Taches cortos – césped artificial", uso: "Césped sintético de última generación.", evita: "Barro profundo" },
  { suela: "TF", nombre: "Grama sintética", uso: "Grama sintética corta, canchas de barrio, fútbol 5 y 8.", evita: "Césped natural húmedo" },
  { suela: "IC", nombre: "Fútbol sala – cancha cubierta", uso: "Microfútbol y fútbol sala en coliseo, madera o cemento liso.", evita: "Grama (pierde agarre)" },
];

export function ContenidoGuia() {
  return (
    <div className="space-y-6 text-sm">
      <div>
        <h3 className="mb-2 font-bold">¿Cómo medir tu pie?</h3>
        <ol className="list-decimal space-y-1 pl-5 text-ink/80">
          <li>Párate sobre una hoja, con la media que usarás, talón contra la pared.</li>
          <li>Marca la punta del dedo más largo y mide en centímetros.</li>
          <li>Busca tu medida en la tabla. Si quedas entre dos tallas, elige la mayor.</li>
          <li>Botines de cuero/sintético ajustan más: si tienes pie ancho, sube media talla o escríbenos.</li>
        </ol>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[320px] overflow-hidden rounded-xl bg-white text-left">
          <thead className="bg-ink text-white">
            <tr>
              <th className="px-3 py-2">Talla (CO / EU)</th>
              <th className="px-3 py-2">Largo del pie</th>
              <th className="px-3 py-2">EE. UU.</th>
            </tr>
          </thead>
          <tbody>
            {TABLA_TALLAS.map((t, i) => (
              <tr key={t.eu} className={i % 2 ? "bg-niebla/40" : ""}>
                <td className="px-3 py-2 font-semibold">{t.eu}</td>
                <td className="px-3 py-2">{t.cm} cm</td>
                <td className="px-3 py-2 text-ink/70">{t.us}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-xs text-ink/50">Tabla orientativa; la horma puede variar según el modelo.</p>
      </div>
      <div>
        <h3 className="mb-2 font-bold">¿Qué suela necesito?</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          {SUPERFICIES.map((s) => (
            <div key={s.suela} className="rounded-xl bg-white p-3">
              <p className="font-bold">
                {s.nombre}
              </p>
              <p className="mt-1 text-ink/80">{s.uso}</p>
              <p className="mt-1 text-xs text-ink/50">Evitar: {s.evita}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ModalGuiaTallas() {
  const { guiaAbierta, setGuiaAbierta } = useTienda();
  return (
    <Modal abierto={guiaAbierta} onClose={() => setGuiaAbierta(false)} titulo="Guía de tallas y superficies" ancho="max-w-2xl">
      <div className="p-5">
        <ContenidoGuia />
      </div>
    </Modal>
  );
}
