import { Catalogo } from "@/components/Catalogo";
import { BarraConfianza, Destacados, Hero } from "@/components/Hero";
import { Soporte } from "@/components/Soporte";
import { FAQ } from "@/lib/faq";
import { TIENDA } from "@/config/tienda";

export default function Home() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Store",
      name: "FUTPRO.CO",
      url: TIENDA.dominio,
      logo: `${TIENDA.dominio}/brand/logo.png`,
      telephone: `+${TIENDA.whatsapp}`,
      address: { "@type": "PostalAddress", addressCountry: "CO" },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.p, acceptedAnswer: { "@type": "Answer", text: f.r } })),
    },
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero />
      <BarraConfianza />
      <Destacados />
      <Catalogo />
      <Soporte />
    </>
  );
}
