import { Link } from 'react-router';
import { FiPackage } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useFavoritos } from '../../context/FavoritosContext';

const precioARS = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' });

const Favoritos = () => {
  const { isAuthenticated } = useAuth();
  const { productos, cargando, guardando, error, recargar, cambiarFavorito } = useFavoritos();

  return (
    <main className="mx-auto min-h-96 max-w-6xl px-5 py-10 sm:px-8">
      <h1 className="mb-6 font-titulo text-5xl uppercase">Favoritos</h1>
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
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {productos.map((producto) => (
          <li key={producto._id} className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-black/10 bg-blanco text-negro">
            <Link to={`/producto/${producto._id}`} className="flex flex-1 flex-col">
              <div className="grid aspect-square place-items-center overflow-hidden bg-hueso text-gris">
                {producto.imagen ? (
                  <img src={producto.imagen} alt="" loading="lazy" className="size-full object-cover" />
                ) : <FiPackage aria-hidden="true" className="size-10" />}
              </div>
              <div className="flex flex-1 flex-col gap-2 p-3">
                <span className="break-words leading-tight font-extrabold">{producto.nombre}</span>
                <span className="mt-auto font-extrabold">{precioARS.format(producto.precio)}</span>
              </div>
            </Link>
            <button
              type="button"
              disabled={cargando || guardando}
              onClick={() => void cambiarFavorito(producto)}
              aria-label={`Quitar ${producto.nombre} de favoritos`}
              className="mx-3 mb-3 min-h-11 rounded-md bg-negro px-2 text-sm font-semibold text-blanco disabled:opacity-60"
            >
              Quitar de favoritos
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
};

export default Favoritos;
