// P05 · Footer compartido · José

import Logo from '../../assets/logo-fullsport-animado.svg';
import imagenDataFiscal from '../../assets/data-fiscal.jpg';
import { FaInstagram, FaFacebookF, FaWhatsapp } from 'react-icons/fa';
import { Link } from 'react-router';
import type { MouseEvent, ReactNode } from 'react';
import { canalesContacto, whatsappContacto } from '../../helpers/contactoTienda';

interface EnlacePie {
  texto: string;
  ruta: string;
  externo?: string;
}

interface PieColumna {
  titulo: string;
  enlaces: EnlacePie[];
}

const qrFiscalComercio = import.meta.env.VITE_FULLSPORT_DATA_FISCAL_QR?.trim();
const redes = [
  { texto: 'Instagram', Icono: FaInstagram, externo: import.meta.env.VITE_FULLSPORT_INSTAGRAM?.trim() || 'https://www.instagram.com/fullsport_tienda/' },
  { texto: 'Facebook', Icono: FaFacebookF, externo: import.meta.env.VITE_FULLSPORT_FACEBOOK?.trim() },
  { texto: 'WhatsApp', Icono: FaWhatsapp, externo: whatsappContacto },
].filter(({ externo }) => Boolean(externo));

const COLUMNAS: PieColumna[] = [
  { titulo: 'Tienda', enlaces: [
    { texto: 'Inicio', ruta: '/' },
    { texto: 'Destacado', ruta: '/destacados' },
    { texto: 'Favoritos', ruta: '/favoritos' },
    { texto: 'Carrito', ruta: '/carrito' },
  ] },
  { titulo: 'Ayuda', enlaces: [
    { texto: 'Contacto', ruta: '/contacto' },
    { texto: 'Envíos', ruta: '/ayuda?tema=envios' },
    { texto: 'Cambios y devoluciones', ruta: '/ayuda?tema=cambios-y-devoluciones' },
    { texto: 'Preguntas frecuentes', ruta: '/ayuda?tema=preguntas-frecuentes' },
  ] },
  { titulo: 'Contacto', enlaces: canalesContacto
    .filter(({ id, enlace }) => id !== 'whatsapp' && enlace)
    .map(({ valor, enlace }) => ({
      texto: valor,
      ruta: '/contacto',
      externo: enlace,
    })),
  },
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
    <footer className="overflow-hidden bg-negro pt-10 font-texto text-blanco lg:pt-20">
      <div className="mx-auto grid w-full max-w-360 grid-cols-2 gap-x-6 gap-y-10 px-5 sm:px-8 md:grid-cols-4 lg:grid-cols-[1.6fr_1fr_1fr_0.9fr_auto] lg:px-16">
        <div className="col-span-2 text-center md:col-span-1 md:text-left">
          <LinkFooter ruta="/" texto="FullSport, inicio" className="inline-block">
            <img src={Logo} alt="" className="h-16" />
          </LinkFooter>
          <p className="mt-3.5 text-sm leading-[1.65] text-[#b9b9bd]">
            Todo para entrenar a tu ritmo:
            <br />
            equipamiento, ropa y accesorios.
          </p>
          <ul aria-label="Redes sociales" className="mt-4 flex flex-wrap justify-center gap-2 md:justify-start">
            {redes.map(({ texto, Icono, externo }) => (
              <li key={texto}>
                <a href={externo} aria-label={texto} className="grid size-11 place-items-center rounded-full border border-white/25 text-hueso hover:text-lima focus-visible:outline-2 focus-visible:outline-lima">
                  <Icono size={20} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        {COLUMNAS.map((columna) => (
          <div key={columna.titulo} className={columna.titulo === 'Contacto' ? 'col-span-2 min-w-0 text-center md:col-span-1 md:text-left' : 'min-w-0'}>
            <p className="mb-4 text-xs font-extrabold uppercase tracking-[0.16em] text-hueso">{columna.titulo}</p>
            <ul>
              {columna.enlaces.map((enlace) => (
                <li key={enlace.texto} className="mb-2.25">
                  <LinkFooter {...enlace} className="break-words text-sm text-[#b9b9bd] transition-colors hover:text-lima" />
                </li>
              ))}
            </ul>
          </div>
        ))}
        <figure className="col-span-2 justify-self-center text-center md:col-span-4 lg:col-span-1 lg:justify-self-end">
          <img src={qrFiscalComercio || imagenDataFiscal} alt={qrFiscalComercio ? 'Código QR de Data Fiscal de FullSport' : 'Imagen provisoria de Data Fiscal'} className="h-auto w-[104px] rounded-xl" />
          <figcaption className="mt-2 text-xs text-gris">Data fiscal</figcaption>
        </figure>
      </div>

      <div
        aria-hidden="true"
        className="my-8 select-none whitespace-nowrap text-center font-titulo text-[clamp(2.8rem,17vw,15rem)] leading-none text-[#17171a] md:my-16"
      >
        FULLSPORT
      </div>

      <div className="mx-auto w-full max-w-360 px-5 sm:px-8 lg:px-16">
        <div className="flex flex-col items-center gap-2 border-t border-borde-oscuro pb-5.5 pt-4.5 text-center text-[0.6rem] text-[#b9b9bd] md:flex-row md:justify-between md:text-left">
          <span>© 2026 FullSport · Todos los derechos reservados</span>
          <span>Hecho en Argentina</span>
        </div>
      </div>
    </footer>
  );
}


export default Footer;


