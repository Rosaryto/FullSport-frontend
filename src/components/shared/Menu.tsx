import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router";
import {
  FaInstagram,
  FaFacebookF,
  FaWhatsapp,
  FaRegHeart,
  FaRegQuestionCircle,
} from "react-icons/fa";
import {
  FiSearch,
  FiShoppingBag,
  FiMenu,
  FiX,
  FiLogOut,
} from "react-icons/fi";

import logo from "../../assets/logo-fullsport-animado.svg";
import { useAppContext } from "../../context/AppContext";
import { useFavoritos } from "../../context/FavoritosContext";
import { useAuth } from "../../context/AuthContext.tsx";
import { whatsappContacto } from "../../helpers/contactoTienda";

// P01 · Header, navegación y menú móvil · Rosario

interface MenuProps {
  onOpenLogin: () => void;
  onOpenRegister: () => void;
}

const Menu = ({ onOpenLogin, onOpenRegister }: MenuProps) => {
  const { cantidadCarrito } = useAppContext();
  const cantidadFavoritos = useFavoritos().productos.length;
  const { isAuthenticated, user, logout } = useAuth();

  const [buscadorAbierto, setBuscadorAbierto] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [termino, setTermino] = useState("");

  const navigate = useNavigate();

  const buscar = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (termino.trim() === '') return;
    navigate(`/busqueda?termino=${termino.trim()}`);
    setTermino('');
    setBuscadorAbierto(false);
    setMenuAbierto(false);
  };

  // Estilo de los links: el activo se marca con una línea lima abajo
  const estiloLink = ({ isActive }: { isActive: boolean }) =>
    `py-4 uppercase text-sm font-semibold tracking-wider transition-colors ${
      isActive ? 'text-white border-b-4 border-lima' : 'text-gris hover:text-white'
    }`;

  return (
    <>
      {/* ENCABEZADO */}
      <header className="bg-negro">
        <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-16 py-4 flex items-center justify-between">
        <Link to="/" aria-label="FullSport, inicio">
          <img src={logo} alt="FullSport" className="h-8 md:h-10" />
        </Link>

        {/* Redes y buscador: solo en tablet y PC */}
        <div className="hidden md:flex items-center gap-5 text-white">
          <a href="https://www.instagram.com/fullsport_tienda/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="opacity-75 hover:opacity-100"><FaInstagram size={20} /></a>
          <Link to="/facebook" aria-label="Facebook" className="opacity-75 hover:opacity-100"><FaFacebookF size={18} /></Link>
          {whatsappContacto && (
            <a href={whatsappContacto} aria-label="WhatsApp" className="opacity-75 hover:opacity-100"><FaWhatsapp size={20} /></a>
          )}

          {buscadorAbierto ? (
            <form onSubmit={buscar} className="flex items-center gap-2 bg-zinc-900 border border-lima rounded-full px-4 py-2 w-80">
              <FiSearch />
              <input
                autoFocus
                value={termino}
                onChange={(e) => setTermino(e.target.value)}
                placeholder="Buscar mancuernas, calzas, bandas…"
                className="bg-transparent outline-none text-sm w-full"
              />
              <button type="button" aria-label="Cerrar búsqueda" onClick={() => setBuscadorAbierto(false)}>
                <FiX />
              </button>
            </form>
          ) : (
            <button
              onClick={() => setBuscadorAbierto(true)}
              className="flex items-center gap-2 border border-zinc-700 rounded-full px-4 py-2 text-sm"
            >
              <FiSearch /> Buscar
            </button>
          )}
        </div>

        {/* Carrito y hamburguesa: solo en celular */}
        <div className="flex md:hidden items-center gap-4 text-white">
          <Link to="/carrito" aria-label="Carrito" className="relative">
            <FiShoppingBag size={24} />
            <span className="absolute -top-2 -right-3 bg-lima text-negro text-xs font-extrabold rounded-full px-1.5">
              {cantidadCarrito}
            </span>
          </Link>
          <button
            onClick={() => setMenuAbierto(!menuAbierto)}
            aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={menuAbierto}
            className="bg-lima text-negro rounded-xl p-2"
          >
            {menuAbierto ? <FiX size={22} /> : <FiMenu size={22} />}
          </button>
        </div>
        </div>
      </header>

      {/* MENÚ DEL CELULAR */}
      {menuAbierto && (
        <div className="md:hidden bg-negro text-white px-5 pb-6 flex flex-col gap-2 border-b border-zinc-800">
          <form onSubmit={buscar} className="flex items-center gap-2 bg-zinc-900 border border-lima rounded-full px-4 py-2 mb-3">
            <FiSearch />
            <input
              value={termino}
              onChange={(e) => setTermino(e.target.value)}
              placeholder="Buscar productos…"
              className="bg-transparent outline-none text-sm w-full"
            />
          </form>
          <NavLink to="/" onClick={() => setMenuAbierto(false)} className="font-titulo text-3xl uppercase">Inicio</NavLink>
          <NavLink to="/destacados" onClick={() => setMenuAbierto(false)} className="font-titulo text-3xl uppercase">Destacado</NavLink>
          <NavLink to="/contacto" onClick={() => setMenuAbierto(false)} className="font-titulo text-3xl uppercase">Contacto</NavLink>
          <NavLink to="/favoritos" onClick={() => { window.scrollTo(0, 0); setMenuAbierto(false); }} className="font-titulo text-3xl uppercase flex items-center gap-3">
            Favoritos
            <span className="font-texto bg-lima text-negro text-xs font-extrabold rounded-full px-2">{cantidadFavoritos}</span>
          </NavLink>
          <NavLink to="/ayuda" onClick={() => setMenuAbierto(false)} className="font-titulo text-3xl uppercase">Ayuda</NavLink>

          {/* Administración: solo para admins con sesión iniciada */}
          {isAuthenticated && user?.rol === "admin" && (
            <NavLink
              to="/administrador"
              onClick={() => setMenuAbierto(false)}
              className="font-titulo text-3xl uppercase"
            >
              Administración
            </NavLink>
          )}

          {/* Sesión en el menú móvil: visitante ve Ingresar/Registrarse;
              cliente y admin ven su nombre, rol y el cierre de sesión. */}
          <div className="flex flex-col gap-3 border-t border-zinc-800 pt-4 mt-3">
            {!isAuthenticated ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMenuAbierto(false);
                    onOpenLogin();
                  }}
                  className="rounded-full border border-lima px-4 py-2 text-lima font-bold uppercase"
                >
                  Ingresar
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuAbierto(false);
                    onOpenRegister();
                  }}
                  className="rounded-full bg-lima px-4 py-2 text-negro font-bold uppercase"
                >
                  Registrarse
                </button>
              </>
            ) : (
              <div className="flex flex-col gap-1">
                <span className="text-white">
                  {user?.nombre} {user?.apellido}
                </span>

                <span
                  className={`text-xs font-bold uppercase tracking-wider ${
                    user?.rol === "admin" ? "text-lima" : "text-gris"
                  }`}
                >
                  {user?.rol === "admin" ? "Administrador" : "Cliente"}
                </span>

                <button
                  type="button"
                  onClick={() => void logout()}
                  className="mt-2 flex items-center gap-2 text-lima"
                >
                  <FiLogOut /> Cerrar sesión
                </button>
              </div>
            )}
          </div>

          <div className="flex gap-4 mt-3">
            <a href="https://www.instagram.com/fullsport_tienda/" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><FaInstagram size={22} /></a>
            <Link to="/facebook" onClick={() => setMenuAbierto(false)} aria-label="Facebook"><FaFacebookF size={20} /></Link>
            {whatsappContacto && <a href={whatsappContacto} aria-label="WhatsApp"><FaWhatsapp size={22} /></a>}
          </div>
        </div>
      )}

      {/* NAVEGACIÓN FIJA: solo en tablet y PC. El padding y los gaps
          se reducen en tablet para que entren los botones de sesión;
          desde lg (1024px) se conservan los valores originales.
          flex-wrap: si el contenido no entra (p. ej. admin con
          Administración), el grupo de la derecha pasa a una segunda
          línea en lugar de desbordar. */}
      <nav className="hidden md:block sticky top-0 z-30 bg-negro border-t border-zinc-800">
        <div className="mx-auto max-w-7xl px-6 lg:px-16 flex items-center justify-between flex-wrap gap-y-1">
        <div className="flex gap-4 lg:gap-10">
          <NavLink to="/" className={estiloLink} end>Inicio</NavLink>
          <NavLink to="/destacados" className={estiloLink}>Destacado</NavLink>
          <NavLink to="/contacto" className={estiloLink}>Contacto</NavLink>
          <NavLink to="/favoritos" onClick={() => window.scrollTo(0, 0)} className={estiloLink}>
            <span className="flex items-center gap-2">
              <FaRegHeart /> Favoritos
              <span className="bg-lima text-negro text-xs font-extrabold rounded-full px-2">{cantidadFavoritos}</span>
            </span>
          </NavLink>

          {/* Administración: solo para admins con sesión iniciada */}
          {isAuthenticated && user?.rol === "admin" && (
            <NavLink to="/administrador" className={estiloLink}>
              Administración
            </NavLink>
          )}
        </div>
        <div className="ml-auto flex gap-4 lg:gap-6 items-center text-white">
          <Link to="/carrito" aria-label="Carrito" className="relative">
            <FiShoppingBag size={24} />
            <span className="absolute -top-2 -right-3 bg-lima text-negro text-xs font-extrabold rounded-full px-1.5">
              {cantidadCarrito}
            </span>
          </Link>
          <NavLink to="/ayuda" className="flex min-h-11 items-center gap-2 text-sm font-semibold hover:text-lima aria-[current=page]:text-lima">
            <FaRegQuestionCircle size={20} aria-hidden="true" /> Ayuda
          </NavLink>

          {/* Sesión en escritorio: Ingresar/Registrarse o usuario + rol + logout */}
          {!isAuthenticated ? (
            <>
              <button
                type="button"
                onClick={onOpenLogin}
                className="rounded-full border border-lima px-4 py-2 text-lima text-sm font-bold"
              >
                Ingresar
              </button>

              <button
                type="button"
                onClick={onOpenRegister}
                className="rounded-full bg-lima px-4 py-2 text-negro text-sm font-bold"
              >
                Registrarse
              </button>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <div className="text-right leading-tight">
                <p className="text-sm">
                  {user?.nombre} {user?.apellido}
                </p>

                <p
                  className={`text-[11px] font-bold uppercase tracking-wider ${
                    user?.rol === "admin" ? "text-lima" : "text-gris"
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
                className="text-lima"
              >
                <FiLogOut size={20} />
              </button>
            </div>
          )}
        </div>
        </div>
      </nav>
    </>
  );
};

export default Menu;
