/**
 * CONFIGURACIÓN DE LA TIENDA — todo lo que el PDF no trae se edita aquí.
 * Los valores marcados con  ⚠️ PENDIENTE  son de ejemplo y deben reemplazarse antes de publicar.
 */
export const TIENDA = {
  nombre: "FUTPRO",
  dominio: "https://futpro.co",
  eslogan: "Calzado de rendimiento para cancha y calle",
  // ⚠️ PENDIENTE: número de WhatsApp en formato internacional, solo dígitos (57 + celular).
  whatsapp: "573000000000",
  // ⚠️ PENDIENTE
  email: "ventas@futpro.co",
  instagram: "https://instagram.com/futpro.co",
  moneda: "COP" as const,
};

/**
 * Pasarela Wompi (Colombia). Se activa al poner la llave pública y el endpoint
 * que calcula la firma de integridad (ver server/wompi-firma.example.ts).
 * La llave secreta de integridad NUNCA va en el frontend.
 */
export const WOMPI = {
  habilitado: false,
  publicKey: "pub_test_XXXXXXXXXXXXXXXX",
  endpointFirma: "/api/wompi/firma",
  redirectUrl: "https://futpro.co/gracias/",
};

export const DEPARTAMENTOS = [
  "Amazonas", "Antioquia", "Arauca", "Atlántico", "Bogotá D.C.", "Bolívar", "Boyacá", "Caldas",
  "Caquetá", "Casanare", "Cauca", "Cesar", "Chocó", "Córdoba", "Cundinamarca", "Guainía",
  "Guaviare", "Huila", "La Guajira", "Magdalena", "Meta", "Nariño", "Norte de Santander",
  "Putumayo", "Quindío", "Risaralda", "San Andrés y Providencia", "Santander", "Sucre",
  "Tolima", "Valle del Cauca", "Vaupés", "Vichada",
];
