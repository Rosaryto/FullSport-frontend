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
  { texto: 'Instagram', Icono: FaInstagram, externo: import.meta.env.VITE_FULLSPORT_INSTAGRAM?.trim() },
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
    <footer className="overflow-hidden bg-negro pt-10 text-blanco md:pt-14">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-2 gap-x-6 gap-y-10 px-4 sm:px-8 md:grid-cols-[2fr_1fr_1fr_2fr]">
        <div className="col-span-2 text-center md:col-span-1 md:text-left">
          <LinkFooter ruta="/" texto="FullSport, inicio" className="inline-block">
            <img src={Logo} alt="" className="h-16" />
          </LinkFooter>
          <p className="mt-3.5 text-[0.72rem] leading-[1.65] text-[#b9b9bd]">
            Todo para entrenar a tu ritmo:
            <br />
            equipamiento, ropa y accesorios.
          </p>
        </div>

        {COLUMNAS.map((columna) => (
          <div key={columna.titulo} className={columna.titulo === 'Contacto' ? 'col-span-2 min-w-0 text-center md:col-span-1 md:text-left' : 'min-w-0'}>
            <h3 className="mb-4 text-[0.6rem] font-extrabold uppercase tracking-[0.16em] text-hueso">{columna.titulo}</h3>
            <ul>
              {columna.enlaces.map((enlace) => (
                <li key={enlace.texto} className="mb-2.25">
                  <LinkFooter {...enlace} className="break-words text-[0.7rem] text-[#b9b9bd] transition-colors hover:text-lima" />
                </li>
              ))}
            </ul>
            {columna.titulo === 'Contacto' && (
              <>
                {redes.length > 0 && (
                  <ul aria-label="Redes sociales" className="mt-3 flex flex-wrap justify-center gap-2 md:justify-start">
                    {redes.map(({ texto, Icono, externo }) => (
                      <li key={texto}>
                        <a href={externo} aria-label={texto} className="grid size-11 place-items-center rounded-md text-hueso hover:text-lima focus-visible:outline-2 focus-visible:outline-lima">
                          <Icono size={20} aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
                <img src={qrFiscalComercio || imagenDataFiscal} alt={qrFiscalComercio ? 'Código QR de Data Fiscal de FullSport' : 'Imagen provisoria de Data Fiscal'} className="mx-auto mt-4 h-auto w-36 max-w-full md:mx-0" />
              </>
            )}
          </div>
        ))}
      </div>

      <div
        aria-hidden="true"
        className="my-8 select-none whitespace-nowrap text-center font-titulo text-[clamp(2.8rem,14vw,6.5rem)] leading-none text-[#17171a] md:mb-10 md:mt-12"
      >
        FULLSPORT
      </div>

      <div className="mx-auto w-full max-w-6xl px-4 sm:px-8">
        <div className="flex flex-col items-center gap-2 border-t border-borde-oscuro pb-5.5 pt-4.5 text-center text-[0.6rem] text-[#b9b9bd] md:flex-row md:justify-between md:text-left">
          <span>© 2026 FullSport · Todos los derechos reservados</span>
          <span>Hecho en Argentina</span>
        </div>
      </div>
    </footer>
  );
}


export default Footer;


