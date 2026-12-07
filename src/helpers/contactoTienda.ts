const email = import.meta.env.VITE_FULLSPORT_EMAIL?.trim() || 'fullsport.dev@gmail.com';
const telefono = import.meta.env.VITE_FULLSPORT_TELEFONO?.trim();
const direccion = import.meta.env.VITE_FULLSPORT_DIRECCION?.trim();
export const whatsappContacto = import.meta.env.VITE_FULLSPORT_WHATSAPP?.trim();

export const canalesContacto = [
  { id: 'email', titulo: 'Correo electrónico', valor: email, enlace: `mailto:${email}` },
  { id: 'telefono', titulo: 'Teléfono', valor: telefono, enlace: telefono ? `tel:${telefono.replace(/[^+\d]/g, '')}` : '' },
  { id: 'direccion', titulo: 'Dirección', valor: direccion, enlace: direccion ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(direccion)}` : '' },
  { id: 'whatsapp', titulo: 'WhatsApp', valor: whatsappContacto ? 'Abrir chat' : '', enlace: whatsappContacto },
] as const;
