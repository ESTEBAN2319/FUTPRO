type P = { className?: string };
const base = (d: React.ReactNode, className = "size-5") => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    {d}
  </svg>
);
export const IcoBuscar = ({ className }: P) => base(<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>, className);
export const IcoBolsa = ({ className }: P) => base(<><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>, className);
export const IcoX = ({ className }: P) => base(<path d="M6 6l12 12M18 6 6 18" />, className);
export const IcoMenos = ({ className }: P) => base(<path d="M5 12h14" />, className);
export const IcoMas = ({ className }: P) => base(<path d="M12 5v14M5 12h14" />, className);
export const IcoFiltro = ({ className }: P) => base(<path d="M4 6h16M7 12h10M10 18h4" />, className);
export const IcoRegla = ({ className }: P) => base(<><rect x="2" y="8" width="20" height="8" rx="1" /><path d="M6 8v3M10 8v4M14 8v3M18 8v4" /></>, className);
export const IcoCamion = ({ className }: P) => base(<><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="17" r="2" /><circle cx="17" cy="17" r="2" /></>, className);
export const IcoEscudo = ({ className }: P) => base(<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z" />, className);
export const IcoCambio = ({ className }: P) => base(<><path d="M4 7h13l-3-3M20 17H7l3 3" /></>, className);
export const IcoFlecha = ({ className }: P) => base(<path d="M5 12h14m-6-6 6 6-6 6" />, className);
export const IcoWhatsApp = ({ className = "size-5" }: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
    <path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3 2.4 1 2.9.8 3.4.7.5-.1 1.7-.7 2-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3ZM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8Zm0-21.6A11.8 11.8 0 0 0 1.9 17.9L.2 24l6.3-1.6A11.8 11.8 0 1 0 12 .2Z" />
  </svg>
);
