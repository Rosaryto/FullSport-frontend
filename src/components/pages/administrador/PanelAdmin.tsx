import { Link, NavLink, Outlet } from 'react-router';
import { FaBoxOpen, FaTags, FaUsers, FaArrowUpRightFromSquare } from 'react-icons/fa6';

// Estilo de cada opción de la barra: lima si es la página actual
const estiloOpcion = ({ isActive }: { isActive: boolean }) =>
  `flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold lg:justify-start lg:rounded-xl lg:py-3 ${
    isActive ? 'bg-lima text-negro' : 'text-gris hover:text-white'
  }`;

// Estructura común de todas las páginas del administrador
const PanelAdmin = () => {
  return (
    <div className="min-h-screen lg:flex">
      <aside className="bg-negro px-4 py-4 lg:w-64 lg:shrink-0 lg:px-5 lg:py-8">
        <p className="mb-4 hidden text-xs font-semibold uppercase tracking-widest text-gris lg:block">
          Administración
        </p>
        <nav className="grid grid-cols-2 gap-2 lg:flex lg:flex-col">
          <NavLink to="/administrador" end className={estiloOpcion}>
            <FaBoxOpen /> Productos
          </NavLink>
          <NavLink to="/administrador/categorias" className={estiloOpcion}>
            <FaTags /> Categorías
          </NavLink>
          <NavLink to="/administrador/usuarios" className={estiloOpcion}>
            <FaUsers /> Usuarios
          </NavLink>
          <Link
            to="/"
            className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-gris hover:text-white lg:justify-start lg:py-3"
          >
            <FaArrowUpRightFromSquare /> Ver tienda
          </Link>
        </nav>
      </aside>
      <main className="flex-1 px-4 py-8 md:px-8 lg:px-10">
        <Outlet />
      </main>
    </div>
  );
};

export default PanelAdmin;
