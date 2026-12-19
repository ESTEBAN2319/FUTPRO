import type { MetadataRoute } from "next";
import { TIENDA } from "@/config/tienda";
import { PRODUCTOS } from "@/lib/catalogo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${TIENDA.dominio}/`, changeFrequency: "weekly", priority: 1 },
    ...PRODUCTOS.map((p) => ({
      url: `${TIENDA.dominio}/modelo/${p.id}/`,
      changeFrequency: "monthly" as const,
      priority: p.destacado ? 0.8 : 0.6,
      images: [`${TIENDA.dominio}${p.og}`],
    })),
  ];
}
