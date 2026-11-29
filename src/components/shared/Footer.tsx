// P05 · Footer compartido · José

import Logo from '../../assets/logo-fullsport-animado.svg';
import logoDataFiscal from '../../assets/data-fiscal.jpg';
import { FaInstagram, FaFacebookF, FaWhatsapp } from 'react-icons/fa';
import { Link } from 'react-router';
import type { MouseEvent, ReactNode } from 'react';

interface EnlacePie {
  texto: string;
  ruta: string;
  externo?: string;
}

interface PieColumna {
  titulo: string;
  enlaces: EnlacePie[];
}

const email = import.meta.env.VITE_FULLSPORT_EMAIL?.trim();
const telefono = import.meta.env.VITE_FULLSPORT_TELEFONO?.trim();
const direccion = import.meta.env.VITE_FULLSPORT_DIRECCION?.trim();
const qrFiscalComercio = import.meta.env.VITE_FULLSPORT_DATA_FISCAL_QR?.trim();
const redes = [
  { texto: 'Instagram', Icono: FaInstagram, externo: import.meta.env.VITE_FULLSPORT_INSTAGRAM?.trim() },
  { texto: 'Facebook', Icono: FaFacebookF, externo: import.meta.env.VITE_FULLSPORT_FACEBOOK?.trim() },
  { texto: 'WhatsApp', Icono: FaWhatsapp, externo: import.meta.env.VITE_FULLSPORT_WHATSAPP?.trim() },
];

const COLUMNAS: PieColumna[] = [
  { titulo: 'Tienda', enlaces: [
    { texto: 'Inicio', ruta: '/' },
    { texto: 'Destacado', ruta: '/#destacados' },
    { texto: 'Favoritos', ruta: '/favoritos' },
    { texto: 'Carrito', ruta: '/carrito' },
  ] },
  { titulo: 'Ayuda', enlaces: [
    { texto: 'Contacto', ruta: '/contacto' },
    { texto: 'Envíos', ruta: '/ayuda?tema=envios' },
    { texto: 'Cambios y devoluciones', ruta: '/ayuda?tema=cambios-y-devoluciones' },
    { texto: 'Preguntas frecuentes', ruta: '/ayuda?tema=preguntas-frecuentes' },
  ] },
  { titulo: 'Contacto', enlaces: [
    { texto: email || 'Correo electrónico', ruta: '/contacto', externo: email && `mailto:${email}` },
    { texto: telefono || 'Teléfono', ruta: '/contacto', externo: telefono && `tel:${telefono.replace(/[^+\d]/g, '')}` },
    { texto: direccion || 'Dirección', ruta: '/contacto', externo: direccion && `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(direccion)}` },
  ] },
];

const irArriba = (evento: MouseEvent<HTMLAnchorElement>) => {
  if (evento.button === 0 && !evento.ctrlKey && !evento.metaKey && !evento.shiftKey && !evento.altKey) {
    window.scrollTo(0, 0);
  }
};

const LinkFooter = ({ ruta, externo, texto, className, children }: EnlacePie & {
  className: string;
  children?: ReactNode;
}) => externo ? (
  <a href={externo} className={className} aria-label={texto}>{children ?? texto}</a>
) : (
  <Link to={ruta} className={className} aria-label={texto} onClick={irArriba}>
    {children ?? texto}
  </Link>
);

const Footer = () => {

  return (
     <footer className="overflow-hidden bg-negro pt-10 text-blanco md:pt-14">
      <div className={`mx-auto w-full max-w [1000pz] px-4 grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-4 lg:grid-cols-6`}>
        <div className="col-span-2 md:col-span-4 lg:col-span-2">
          <LinkFooter ruta="/" texto="FullSport, inicio" className="inline-block">
            <img src={Logo} alt="" className="h-16" />
          </LinkFooter>
          <p className="mt-3.5 text-[0.72rem] leading-[1.65] text-[#b9b9bd]">
            Todo para entrenar a tu ritmo:
            <br />
            equipamiento, ropa y accesorios.
          </p>
          <div className="hidden md:flex items-center gap-5 text-white mt-5.5">
            {redes.map(({ texto, Icono, externo }) => (
              <LinkFooter
                key={texto}
                ruta="/contacto"
                externo={externo}
                texto={externo ? texto : `Contacto · ${texto}`}
                className="opacity-75 hover:opacity-100"
              >
                <Icono size={20} />
              </LinkFooter>
            ))}
          </div>
        </div>

        {COLUMNAS.map((columna) => (
          <div key={columna.titulo}>
            <h3 className="mb-4 text-[0.6rem] font-extrabold uppercase tracking-[0.16em] text-hueso">{columna.titulo}</h3>
            <ul>
              {columna.enlaces.map((enlace) => (
                <li key={enlace.texto} className="mb-2.25">
                  <LinkFooter {...enlace} className="break-words text-[0.7rem] text-[#b9b9bd] transition-colors hover:text-lima" />
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="flex flex-col items-start lg:items-end">
          <img
            src={qrFiscalComercio || logoDataFiscal}
            alt={qrFiscalComercio ? 'Código QR de Data Fiscal de FullSport' : 'Logo de Data Fiscal'}
            width={qrFiscalComercio ? 100 : 239}
            height={qrFiscalComercio ? 100 : 327}
            className="h-auto w-[100px] max-w-full"
          />
        </div>
      </div>

      <div
        aria-hidden="true"
        className="my-8 select-none whitespace-nowrap text-center font-titulo text-[clamp(5rem,22vw,10.5rem)] leading-none text-[#17171a] md:mb-10 md:mt-12"
      >
        FULLSPORT
      </div>

      <div className={`mx-auto w-full max-w [1000pz] px-4`}>
        <div className="flex flex-col items-center gap-2 border-t border-borde-oscuro pb-5.5 pt-4.5 text-center text-[0.6rem] text-[#b9b9bd] md:flex-row md:justify-between md:text-left">
          <span>© 2026 FullSport · Todos los derechos reservados</span>
          <span>Hecho en Argentina</span>
        </div>
      </div>
    </footer>
  );
}


export default Footer;


