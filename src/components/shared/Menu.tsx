import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router';
import { FaInstagram, FaFacebookF, FaWhatsapp, FaRegHeart, FaRegQuestionCircle } from 'react-icons/fa';
import { FiSearch, FiShoppingBag, FiMenu, FiX } from 'react-icons/fi';
import logo from '../../assets/logo-fullsport-animado.svg';
import { useAppContext } from '../../context/AppContext';

// P01 · Header, navegación y menú móvil · Rosario
const Menu = () => {
  const { cantidadFavoritos, cantidadCarrito } = useAppContext();
  const [buscadorAbierto, setBuscadorAbierto] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [termino, setTermino] = useState('');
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
      <header className="bg-negro px-4 md:px-16 py-4 flex items-center justify-between">
        <Link to="/" aria-label="FullSport, inicio">
          <img src={logo} alt="FullSport" className="h-8 md:h-10" />
        </Link>

        {/* Redes y buscador: solo en tablet y PC */}
        <div className="hidden md:flex items-center gap-5 text-white">
          <a href="#" aria-label="Instagram" className="opacity-75 hover:opacity-100"><FaInstagram size={20} /></a>
          <a href="#" aria-label="Facebook" className="opacity-75 hover:opacity-100"><FaFacebookF size={18} /></a>
          <a href="#" aria-label="WhatsApp" className="opacity-75 hover:opacity-100"><FaWhatsapp size={20} /></a>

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
          <a href="/#destacados" onClick={() => setMenuAbierto(false)} className="font-titulo text-3xl uppercase">Destacado</a>
          <NavLink to="/contacto" onClick={() => setMenuAbierto(false)} className="font-titulo text-3xl uppercase">Contacto</NavLink>
          <NavLink to="/favoritos" onClick={() => setMenuAbierto(false)} className="font-titulo text-3xl uppercase flex items-center gap-3">
            Favoritos
            <span className="font-texto bg-lima text-negro text-xs font-extrabold rounded-full px-2">{cantidadFavoritos}</span>
          </NavLink>
          <NavLink to="/ayuda" onClick={() => setMenuAbierto(false)} className="font-titulo text-3xl uppercase">Ayuda</NavLink>
          <div className="flex gap-4 mt-3">
            <a href="#" aria-label="Instagram"><FaInstagram size={22} /></a>
            <a href="#" aria-label="Facebook"><FaFacebookF size={20} /></a>
            <a href="#" aria-label="WhatsApp"><FaWhatsapp size={22} /></a>
          </div>
        </div>
      )}

      {/* NAVEGACIÓN FIJA: solo en tablet y PC */}
      <nav className="hidden md:flex sticky top-0 z-10 bg-negro border-t border-zinc-800 px-16 items-center justify-between">
        <div className="flex gap-10">
          <NavLink to="/" className={estiloLink} end>Inicio</NavLink>
          <a href="/#destacados" className="py-4 uppercase text-sm font-semibold tracking-wider text-gris hover:text-white">Destacado</a>
          <NavLink to="/contacto" className={estiloLink}>Contacto</NavLink>
          <NavLink to="/favoritos" className={estiloLink}>
            <span className="flex items-center gap-2">
              <FaRegHeart /> Favoritos
              <span className="bg-lima text-negro text-xs font-extrabold rounded-full px-2">{cantidadFavoritos}</span>
            </span>
          </NavLink>
        </div>
        <div className="flex gap-6 items-center text-white">
          <Link to="/carrito" aria-label="Carrito" className="relative">
            <FiShoppingBag size={24} />
            <span className="absolute -top-2 -right-3 bg-lima text-negro text-xs font-extrabold rounded-full px-1.5">
              {cantidadCarrito}
            </span>
          </Link>
          <Link to="/ayuda" aria-label="Ayuda"><FaRegQuestionCircle size={22} /></Link>
        </div>
      </nav>
    </>
  );
};

export default Menu;
