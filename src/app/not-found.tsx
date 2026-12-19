import Link from "next/link";

export default function NoEncontrado() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="titulo text-6xl">404</p>
      <p className="mt-3 text-ink/70">Este modelo no existe. El catálogo va del 001 al 318.</p>
      <Link href="/#catalogo" className="btn-negro mt-6">Ir al catálogo</Link>
    </div>
  );
}
