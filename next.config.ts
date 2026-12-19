import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Exportación estática: genera /out con una página HTML por modelo (SEO) y se
  // puede alojar en cualquier hosting estático (Netlify, Vercel, Cloudflare Pages, cPanel).
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true }, // las imágenes ya se generan optimizadas (WebP/AVIF) por el script
};

export default nextConfig;
