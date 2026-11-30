import { Link } from 'react-router';
import { useAppContext } from '../../context/AppContext';

const precioARS = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' });

const Favoritos = () => {
  const { favoritos, alternarFavorito } = useAppContext();

  return (
    <main className="mx-auto min-h-screen max-w-7xl p-8">
      <h1 className="font-titulo text-5xl uppercase">Favoritos</h1>
      {favoritos.length === 0 ? (
        <div className="mt-4">
          <p>Todavía no agregaste productos a favoritos.</p>
          <Link className="mt-2 inline-block underline" to="/">Ver productos</Link>
        </div>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {favoritos.map((producto) => (
            <li key={producto._id} className="rounded-xl border border-black/10 bg-white p-4 text-negro">
              {producto.imagen && (
                <img src={producto.imagen} alt="" loading="lazy" className="mb-3 aspect-square w-full rounded-lg object-cover" />
              )}
              <h2 className="font-extrabold">{producto.nombre}</h2>
              <p className="text-sm text-negro/65">{producto.categoria}</p>
              <p className="mt-2 font-bold">{precioARS.format(producto.precio)}</p>
              <button
                type="button"
                className="mt-3 min-h-11 underline"
                aria-label={`Quitar de favoritos: ${producto.nombre}`}
                onClick={() => alternarFavorito(producto)}
              >
                Quitar de favoritos
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
};

export default Favoritos;
