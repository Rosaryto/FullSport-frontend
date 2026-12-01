import { Link } from 'react-router';
import { useAuth } from '../../context/AuthContext';
import { useFavoritos } from '../../context/FavoritosContext';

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
          <li key={producto._id} className="rounded-2xl border border-zinc-200 bg-blanco p-4">
            <Link to={`/producto/${producto._id}`} className="block">
              <img src={producto.imagen} alt="" className="mb-3 h-40 w-full object-contain" />
              <span className="block font-bold">{producto.nombre}</span>
              <span>$ {producto.precio.toLocaleString('es-AR')}</span>
            </Link>
            <button
              type="button"
              disabled={cargando || guardando}
              onClick={() => void cambiarFavorito(producto)}
              aria-label={`Quitar ${producto.nombre} de favoritos`}
              className="mt-3 rounded-full bg-negro px-4 py-2 text-sm font-bold text-blanco disabled:opacity-60"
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
