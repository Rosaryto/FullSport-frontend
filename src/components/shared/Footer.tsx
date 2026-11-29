// P05 · Footer compartido · José

import Logo from '../../assets/logo-fullsport-animado.svg';
import { FaInstagram, FaFacebookF, FaWhatsapp } from 'react-icons/fa';


interface PieColumna {
  titulo: string;
  enlaces: string[];
}

const COLUMNAS: PieColumna[] = [
  { titulo: 'Tienda', enlaces: ['Inicio', 'Destacado', 'Favoritos', 'Carrito'] },
  { titulo: 'Ayuda', enlaces: ['Contacto', 'Envíos', 'Cambios y devoluciones', 'Preguntas frecuentes'] },
  { titulo:'Contacto', enlaces: ['[EMAIL]', '[TELÉFONO]', '[DIRECCIÓN]'] },
];
const Footer = () => {

  return (
     <footer className="overflow-hidden bg-negro pt-10 text-blanco md:pt-14">
      <div className={`mx-auto w-full max-w [1000pz] px-4 grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-4 lg:grid-cols-6`}>
        <div className="col-span-2 md:col-span-4 lg:col-span-2">
          <img src={Logo} alt="" className="h-16" />
          <p className="mt-3.5 text-[0.72rem] leading-[1.65] text-[#b9b9bd]">
            Todo para entrenar a tu ritmo:
            <br />
            equipamiento, ropa y accesorios.
          </p>
          <div className="hidden md:flex items-center gap-5 text-white mt-5.5">
          <a href="#" aria-label="Instagram" className="opacity-75 hover:opacity-100 "><FaInstagram size={20} /></a>
          <a href="#" aria-label="Facebook" className="opacity-75 hover:opacity-100"><FaFacebookF size={18} /></a>
          <a href="#" aria-label="WhatsApp" className="opacity-75 hover:opacity-100"><FaWhatsapp size={20} /></a>
</div>
        </div>

        {COLUMNAS.map((columna) => (
          <div key={columna.titulo}>
            <h3 className="mb-4 text-[0.6rem] font-extrabold uppercase tracking-[0.16em] text-hueso">{columna.titulo}</h3>
            <ul>
              {columna.enlaces.map((enlace) => (
                <li key={enlace} className="mb-2.25">
                  <a href="#" className="text-[0.7rem] text-[#b9b9bd] transition-colors hover:text-lima">
                    {enlace}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="flex flex-col items-start lg:items-end">
          <div className="flex flex-col items-center">
            <div className="grid size-[76px] place-items-center rounded-md bg-hueso text-[0.6rem] font-extrabold text-negro">
              QR
            </div>
            <span className="mt-2 text-[0.55rem] text-[#b9b9bd]">Data fiscal</span>
          </div>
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


