import { Link } from 'react-router';
import { FaImage } from 'react-icons/fa6';
import type { Producto } from '../../../interfaces/Producto';

interface Props {
  producto: Producto;
  borrar: (producto: Producto) => void;
  cambiarDestacado: (producto: Producto) => void;
}

// Color y texto del stock: coral si no hay, naranja si quedan pocos, verde si hay
const mostrarStock = (stock: number) => {
  if (stock === 0) return <span className="font-semibold uppercase text-coral">Sin stock</span>;
  if (stock <= 5) return <span className="font-semibold text-amber-600">{stock} u.</span>;
  return <span className="font-semibold text-green-700">{stock} u.</span>;
};

// Una fila de la tabla en PC; en celular se ve como tarjeta
const FilaProducto = ({ producto, borrar, cambiarDestacado }: Props) => {
  return (
    <article className="grid grid-cols-[3rem_1fr_auto] items-center gap-x-3 gap-y-3 rounded-2xl bg-white p-4 md:grid-cols-[3rem_2fr_1.3fr_1fr_0.8fr_0.8fr_auto] md:rounded-none md:border-b md:border-hueso md:px-3">
      <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl bg-hueso">
        {producto.imagen ? (
          <img src={producto.imagen} alt={producto.nombre} className="h-full w-full object-cover" />
        ) : (
          <FaImage className="text-gris" />
        )}
      </div>

      <div className="md:contents">
        <p className="font-semibold">{producto.nombre}</p>
        <p className="text-sm text-gris md:text-base">{producto.categoria}</p>
      </div>

      {/* Interruptor de destacado */}
      <button
        type="button"
        onClick={() => cambiarDestacado(producto)}
        aria-label={producto.destacado ? 'Quitar de destacados' : 'Mostrar en destacados'}
        className={`relative h-8 w-14 rounded-full transition md:order-none ${
          producto.destacado ? 'bg-negro' : 'bg-hueso'
        } md:col-start-6`}
      >
        <span
          className={`absolute top-1 h-6 w-6 rounded-full transition-all ${
            producto.destacado ? 'left-7 bg-lima' : 'left-1 bg-white shadow'
          }`}
        ></span>
      </button>

      {/* En celular: precio y botones en la misma línea */}
      <div className="col-span-3 flex items-center justify-between gap-2 md:contents">
        <p className="flex items-baseline gap-2 md:col-start-4 md:row-start-1">
          <span className="whitespace-nowrap font-titulo text-2xl md:font-texto md:text-base md:font-bold">
            $ {producto.precio.toLocaleString('es-AR')}
          </span>
          <span className="whitespace-nowrap text-sm md:hidden">
            {mostrarStock(producto.stock)}
          </span>
        </p>
        <p className="hidden md:col-start-5 md:row-start-1 md:block">
          {mostrarStock(producto.stock)}
        </p>

        <div className="flex justify-end gap-2 md:col-start-7 md:row-start-1">
          <Link
            to={`/administrador/editar/${producto._id}`}
            className="rounded-full border border-gris/50 px-3 py-2 text-sm font-semibold hover:border-negro md:px-4"
          >
            Editar
          </Link>
          <button
            type="button"
            onClick={() => borrar(producto)}
            className="rounded-full bg-coral/10 px-3 py-2 text-sm md:px-4 font-semibold text-coral hover:bg-coral hover:text-white"
          >
            Borrar
          </button>
        </div>
      </div>
    </article>
  );
};

export default FilaProducto;
