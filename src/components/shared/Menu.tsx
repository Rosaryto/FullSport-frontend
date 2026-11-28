import logo from "../../assets/logo-fullsport-animado.svg";
import { useState } from "react";
import { CONTENEDOR } from "../../utilidades/clases";

const ENLACES: string[] = ["Inicio", "Destacado", "Contacto"];

interface RedSocial {
  icono: string; // clase de Bootstrap Icons
  nombre: string;
}

const REDES: RedSocial[] = [
  { icono: "bi-instagram", nombre: "Instagram" },
  { icono: "bi-facebook", nombre: "Facebook" },
  { icono: "bi-whatsapp", nombre: "WhatsApp" },
];

interface RedesSocialesProps {
  circulares?: boolean;
}

export function RedesSociales({ circulares = false }: RedesSocialesProps) {
  return (
    <div
      className={`flex items-center ${circulares ? "mt-5.5 gap-2.5" : "gap-4.5"}`}
    >
      {REDES.map((red) => (
        <a
          key={red.nombre}
          href="#"
          aria-label={red.nombre}
          className={
            circulares
              ? "grid size-[34px] place-items-center rounded-full border border-[#2c2c2f] text-[0.85rem] text-[#cfcfd2] transition-colors hover:text-lima"
              : "text-base text-[#cfcfd2] transition-colors hover:text-lima"
          }
        >
          <i className={`bi ${red.icono}`} aria-hidden="true" />
        </a>
      ))}
    </div>
  );
}

interface AccionesEncabezadoProps {
  cantidadCarrito: number;
}

function AccionesEncabezado({ cantidadCarrito }: AccionesEncabezadoProps) {
  return (
    <div className="flex items-center gap-4 text-[1.05rem]">
      <a
        href="#"
        className="relative text-blanco"
        aria-label={`Carrito, ${cantidadCarrito} productos`}
      >
        <i className="bi bi-bag" aria-hidden="true" />
        {cantidadCarrito > 0 && (
          <span className="absolute -right-2 -top-1.5 h-[15px] min-w-[15px] rounded-full bg-lima text-center text-[0.58rem] font-extrabold leading-[15px] text-negro">
            {cantidadCarrito}
          </span>
        )}
      </a>
      <a href="#" className="text-blanco" aria-label="Ayuda">
        <i className="bi bi-question-circle" aria-hidden="true" />
      </a>
    </div>
  );
}

interface EncabezadoProps {
  cantidadCarrito: number;
  cantidadFavoritos: number;
}

const Menu = ({ cantidadCarrito, cantidadFavoritos }: EncabezadoProps) => {
  const [menuAbierto, setMenuAbierto] = useState<boolean>(false);

  const claseEnlace =
    "flex w-full items-center gap-2 border-b border-borde-oscuro py-3.5 text-[0.8rem] font-semibold uppercase " +
    "tracking-[0.12em] text-[#d4d4d6] transition-colors hover:text-lima md:w-auto md:border-0 md:text-[0.72rem]";

  return (
    <header className="relative z-[100] bg-negro text-blanco">
      {/* Fila superior: logo + redes (PC) o acciones + hamburguesa (mobile) */}
      <div className="border-b border-borde-oscuro py-3.5">
        <div className={`${CONTENEDOR} flex items-center justify-between`}>
          <a href="#" aria-label="Ir al inicio" className="flex shrink-0 items-center">
           <img src={logo} alt="logo" className="block h-9 max-w-[200px] w-auto object-contain object-left md:h-11 md:max-w-[260px] lg:h-12 lg:max-w-[300px] "/>
         </a>

          <div className="hidden items-center md:flex">
            <RedesSociales />
            <span className="ml-5.5 h-5 w-px bg-[#333]" />
          </div>

          <div className="flex items-center gap-6 md:hidden">
            <AccionesEncabezado cantidadCarrito={cantidadCarrito} />
            <button
              onClick={() => setMenuAbierto(!menuAbierto)}
              aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={menuAbierto}
              className="text-2xl leading-none text-blanco"
            >
              <i
                className={`bi ${menuAbierto ? "bi-x-lg" : "bi-list"}`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>

      {/* Fila de navegación */}
      <div className="relative md:border-b md:border-borde-oscuro">
        <div
          className={`${CONTENEDOR} flex items-center justify-between md:min-h-11`}
        >
          <nav
            className={`${menuAbierto ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col items-start border-b border-borde-oscuro bg-negro px-4 pb-5 pt-1.5
              md:static md:flex md:flex-row md:items-center md:gap-6 md:border-0 md:p-0 lg:gap-8`}
          >
            {ENLACES.map((enlace) => (
              <a key={enlace} href="#" className={claseEnlace}>
                {enlace}
              </a>
            ))}
            <a href="#" className={claseEnlace}>
              Favoritos
              <span className="h-3.5 min-w-[18px] rounded-full bg-lima px-1.5 text-center text-[0.62rem] font-extrabold leading-[14px] tracking-normal text-negro">
                {cantidadFavoritos}
              </span>
            </a>
            <div className="mt-3 md:hidden">
              <RedesSociales />
            </div>
          </nav>

          <div className="ml-auto hidden md:flex">
            <AccionesEncabezado cantidadCarrito={cantidadCarrito} />
          </div>
        </div>
      </div>
    </header>
  );

};

export default Menu;
