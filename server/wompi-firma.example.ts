/**
 * EJEMPLO de función serverless (Vercel / Netlify / Cloudflare Workers) que firma pagos Wompi.
 * No forma parte del build estático. Copiar a la plataforma elegida y definir la variable
 * de entorno WOMPI_INTEGRITY_SECRET (panel de Wompi → Desarrolladores → Secretos).
 *
 * Además, configura el webhook de eventos de Wompi para confirmar el pago del lado servidor
 * antes de despachar (no confiar solo en la redirección del cliente).
 */
import { createHash } from "node:crypto";

export async function POST(req: Request) {
  const { referencia, amountInCents, currency } = (await req.json()) as {
    referencia: string;
    amountInCents: number;
    currency: "COP";
  };
  if (!/^FP-[A-Z0-9]+$/.test(referencia) || !Number.isInteger(amountInCents) || amountInCents <= 0) {
    return new Response("Solicitud inválida", { status: 400 });
  }
  // Recomendado: recalcular el monto en el servidor a partir del carrito para evitar manipulación.
  const secreto = process.env.WOMPI_INTEGRITY_SECRET!;
  const firma = createHash("sha256").update(`${referencia}${amountInCents}${currency}${secreto}`).digest("hex");
  return Response.json({ firma });
}
