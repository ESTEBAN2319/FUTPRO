import { WOMPI } from "@/config/tienda";
import type { DatosEnvio } from "./types";

/**
 * Base para pagar con Wompi Web Checkout (redirección).
 * 1) El backend (server/wompi-firma.example.ts) recibe referencia + monto y devuelve
 *    la firma SHA-256(referencia + montoEnCentavos + moneda + secretoIntegridad).
 * 2) El frontend redirige al checkout con esa firma.
 * Verifica los nombres de parámetros contra la documentación vigente de Wompi antes de producción.
 */
export async function pagarConWompi(totalCop: number, datos: DatosEnvio) {
  if (!WOMPI.habilitado) throw new Error("Wompi no está configurado (src/config/tienda.ts)");
  const referencia = `FP-${Date.now().toString(36).toUpperCase()}`;
  const amountInCents = Math.round(totalCop * 100);
  const res = await fetch(WOMPI.endpointFirma, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ referencia, amountInCents, currency: "COP" }),
  });
  if (!res.ok) throw new Error("No se pudo firmar el pago");
  const { firma } = (await res.json()) as { firma: string };

  const p = new URLSearchParams({
    "public-key": WOMPI.publicKey,
    currency: "COP",
    "amount-in-cents": String(amountInCents),
    reference: referencia,
    "signature:integrity": firma,
    "redirect-url": WOMPI.redirectUrl,
    "customer-data:full-name": datos.nombre,
    "customer-data:phone-number": datos.celular.replace(/\D/g, ""),
    "customer-data:legal-id": datos.documento.replace(/\D/g, ""),
    "customer-data:legal-id-type": "CC",
    "shipping-address:address-line-1": `${datos.direccion} ${datos.barrio}`.trim(),
    "shipping-address:city": datos.ciudad,
    "shipping-address:region": datos.departamento,
    "shipping-address:country": "CO",
    "shipping-address:phone-number": datos.celular.replace(/\D/g, ""),
  });
  if (datos.email) p.set("customer-data:email", datos.email);
  window.location.href = `https://checkout.wompi.co/p/?${p.toString()}`;
}
