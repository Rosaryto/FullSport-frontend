import { FiLogOut } from "react-icons/fi";
import { useState } from "react";
import { Link } from "react-router";
import logo from "../../assets/logo-fullsport-animado.svg";
import { useAuth } from "../../context/AuthContext.tsx";
import { CONTENEDOR } from "../../utilidades/clases";

// P01 · Header, navegación y menú móvil · Rosario
interface EnlaceNav {
  texto: string;
  ruta: string;
}

const ENLACES: EnlaceNav[] = [
  { texto: "Inicio", ruta: "/" },
  { texto: "Destacados", ruta: "/" },
  { texto: "Contacto", ruta: "/contacto" },
];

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
      <Link
        to="/carrito"
        className="relative text-blanco"
        aria-label={`Carrito, ${cantidadCarrito} productos`}
      >
        <i className="bi bi-bag" aria-hidden="true" />
        {cantidadCarrito > 0 && (
          <span className="absolute -right-2 -top-1.5 h-[15px] min-w-[15px] rounded-full bg-lima text-center text-[0.58rem] font-extrabold leading-[15px] text-negro">
            {cantidadCarrito}
          </span>
        )}
      </Link>
      <Link to="/ayuda" className="text-blanco" aria-label="Ayuda">
        <i className="bi bi-question-circle" aria-hidden="true" />
      </Link>
    </div>
  );
}

interface BloqueSesionProps {
  onOpenLogin: () => void;
  onOpenRegister: () => void;
}

// Menú según el rol: visitante ve ingreso/registro; cliente y admin
// ven su nombre, rol y el botón de cerrar sesión. El estado real
// vive en AuthContext (sin estados duplicados).
function BloqueSesion({ onOpenLogin, onOpenRegister }: BloqueSesionProps) {
  const { isAuthenticated, user, logout } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenLogin}
          className="rounded-full border border-[#D4FF3A] px-4 py-1.5 text-[0.7rem] font-bold uppercase tracking-[0.12em] text-[#D4FF3A] transition-colors hover:bg-[#D4FF3A] hover:text-negro"
        >
          Ingresar
        </button>
        <button
          type="button"
          onClick={onOpenRegister}
          className="rounded-full bg-[#D4FF3A] px-4 py-1.5 text-[0.7rem] font-bold uppercase tracking-[0.12em] text-negro transition-colors hover:bg-[#E4FF79]"
        >
          Registrarse
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <div className="hidden text-right leading-tight sm:block">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F4F4F1]">
          {user?.nombre} {user?.apellido}
        </p>
        <p
          className={`text-[10px] font-bold uppercase tracking-[0.2em] ${
            user?.rol === "admin" ? "text-[#D4FF3A]" : "text-[#A1A1A6]"
          }`}
        >
          {user?.rol === "admin" ? "Administrador" : "Cliente"}
        </p>
      </div>

      <button
        type="button"
        onClick={() => void logout()}
        title="Cerrar sesión"
        aria-label="Cerrar sesión"
        className="flex h-10 w-10 items-center justify-center rounded-full border border-[#303030] bg-[#171717] text-[#D4FF3A] transition duration-300 hover:border-[#D4FF3A] hover:bg-[#D4FF3A] hover:text-[#0B0B0C]"
      >
        <FiLogOut size={18} />
      </button>
    </div>
  );
}

interface EncabezadoProps {
  cantidadCarrito: number;
  cantidadFavoritos: number;
  onOpenLogin: () => void;
  onOpenRegister: () => void;
}

const Menu = ({
  cantidadCarrito,
  cantidadFavoritos,
  onOpenLogin,
  onOpenRegister,
}: EncabezadoProps) => {
  const [menuAbierto, setMenuAbierto] = useState<boolean>(false);
  const { isAuthenticated, user } = useAuth();

  const claseEnlace =
    "flex w-full items-center gap-2 border-b border-borde-oscuro py-3.5 text-[0.8rem] font-semibold uppercase " +
    "tracking-[0.12em] text-[#d4d4d6] transition-colors hover:text-lima lg:w-auto lg:border-0 lg:text-[0.72rem]";

  const cerrarMenu = () => setMenuAbierto(false);

  return (
    <header className="relative z-[100] bg-negro text-blanco">
      {/* Fila superior: logo + redes (PC) o acciones + hamburguesa (mobile) */}
      <div className="border-b border-borde-oscuro py-3.5">
        <div className={`${CONTENEDOR} flex items-center justify-between`}>
          <Link
            to="/"
            aria-label="Ir al inicio"
            className="flex shrink-0 items-center"
            onClick={cerrarMenu}
          >
            <img
              src={logo}
              alt="logo"
              className="block h-9 max-w-[200px] w-auto object-contain object-left md:h-11 md:max-w-[260px] lg:h-12 lg:max-w-[300px] "
            />
          </Link>

          <div className="hidden items-center lg:flex">
            <RedesSociales />
            <span className="ml-5.5 h-5 w-px bg-[#333]" />
          </div>

          <div className="flex items-center gap-6 lg:hidden">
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
      <div className="relative lg:border-b lg:border-borde-oscuro">
        <div
          className={`${CONTENEDOR} flex flex-wrap items-center justify-between gap-y-2 lg:min-h-11`}
        >
          <nav
            className={`${menuAbierto ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col items-start border-b border-borde-oscuro bg-negro px-4 pb-5 pt-1.5
              lg:static lg:flex lg:flex-row lg:items-center lg:gap-8 lg:border-0 lg:p-0`}
          >
            {ENLACES.map((enlace) => (
              <Link
                key={enlace.texto}
                to={enlace.ruta}
                className={claseEnlace}
                onClick={cerrarMenu}
              >
                {enlace.texto}
              </Link>
            ))}
            <Link
              to="/favoritos"
              className={claseEnlace}
              onClick={cerrarMenu}
            >
              Favoritos
              <span className="h-3.5 min-w-[18px] rounded-full bg-lima px-1.5 text-center text-[0.62rem] font-extrabold leading-[14px] tracking-normal text-negro">
                {cantidadFavoritos}
              </span>
            </Link>
            {isAuthenticated && user?.rol === "admin" && (
              <Link
                to="/administrador"
                className={claseEnlace}
                onClick={cerrarMenu}
              >
                Administración
              </Link>
            )}

            {/* Sesión en móvil: dentro del menú hamburguesa. Al tocar
                Ingresar/Registrarse el menú se cierra para que no quede
                encima del modal (el encabezado tiene mayor z-index). */}
            <div
              className="mt-4 w-full border-t border-borde-oscuro pt-4 lg:hidden"
              onClick={cerrarMenu}
            >
              <BloqueSesion
                onOpenLogin={onOpenLogin}
                onOpenRegister={onOpenRegister}
              />
            </div>

            <div className="mt-4 lg:hidden">
              <RedesSociales />
            </div>
          </nav>

          <div className="ml-auto hidden items-center gap-5 lg:flex">
            <AccionesEncabezado cantidadCarrito={cantidadCarrito} />
            <BloqueSesion
              onOpenLogin={onOpenLogin}
              onOpenRegister={onOpenRegister}
            />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Menu;
