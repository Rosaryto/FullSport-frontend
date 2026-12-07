import { Link } from 'react-router';
import { useAuth } from '../../context/AuthContext';
import { useFavoritos } from '../../context/FavoritosContext';
import TarjetaProducto from '../products/TarjetaProducto';

const Favoritos = () => {
  const { isAuthenticated } = useAuth();
  const { productos, cargando, error, recargar } = useFavoritos();

  return (
    <main className="min-h-96 bg-hueso text-negro">
      <header className="bg-negro text-blanco">
        <div className="mx-auto max-w-360 px-5 pb-10 pt-8 sm:px-8 lg:px-16 lg:pb-12">
          <nav aria-label="Ubicación" className="flex items-center gap-2 text-sm">
            <Link to="/" className="text-zinc-400 hover:text-blanco">Inicio</Link>
            <span aria-hidden="true" className="text-zinc-400">/</span>
            <span aria-current="page" className="text-lima">Favoritos</span>
          </nav>
          <h1 className="mt-6 font-titulo text-5xl uppercase leading-none sm:text-7xl lg:text-[6.25rem]">Tus favoritos</h1>
          <p className="mt-5 text-zinc-400 sm:text-lg">
            Los productos que marcaste con el corazón. Para guardarlos tenés que iniciar sesión.
          </p>
        </div>
      </header>
      <div className="mx-auto max-w-360 px-5 py-10 sm:px-8 lg:px-16 lg:pb-24 lg:pt-12">
        {!isAuthenticated && <p>Iniciá sesión para ver tus favoritos.</p>}
        {cargando && <p role="status">Cargando tus favoritos…</p>}
        {error && (
          <div className="mb-4">
            <p role="alert">{error}</p>
            <button type="button" onClick={recargar} className="font-bold underline">Recargar favoritos</button>
          </div>
        )}
        {isAuthenticated && !cargando && !error && productos.length === 0 && (
          <p>Todavía no agregaste productos a favoritos.</p>
        )}
        {isAuthenticated && !cargando && (!error || productos.length > 0) && (
          <p className="mb-5 text-sm text-negro/70">
            {productos.length} {productos.length === 1 ? 'producto guardado' : 'productos guardados'}
          </p>
        )}
        <ul className="grid gap-[1.125rem] sm:grid-cols-2 lg:grid-cols-4">
          {productos.map((producto) => (
            <TarjetaProducto key={producto._id} producto={producto} enFavoritos />
          ))}
        </ul>
      </div>
    </main>
  );
};

export default Favoritos;
