import type { ImagenProducto } from "@/lib/types";

/** <picture> con AVIF → WebP, lazy loading y dimensiones fijas (sin saltos de layout). */
export function FotoModelo({
  img,
  className = "",
  prioridad = false,
  sizes = "(min-width:1280px) 22vw, (min-width:768px) 30vw, 48vw",
}: {
  img: ImagenProducto;
  className?: string;
  prioridad?: boolean;
  sizes?: string;
}) {
  return (
    <picture>
      {img.avif && <source srcSet={img.avif} type="image/avif" sizes={sizes} />}
      <img
        src={img.src}
        alt={img.alt}
        width={img.w}
        height={img.h}
        loading={prioridad ? "eager" : "lazy"}
        fetchPriority={prioridad ? "high" : "auto"}
        decoding="async"
        sizes={sizes}
        className={className}
      />
    </picture>
  );
}
