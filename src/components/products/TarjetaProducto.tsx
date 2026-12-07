import { useState } from 'react';
import { Link } from 'react-router';
import { FiCheck, FiHeart, FiPackage } from 'react-icons/fi';
import Swal from 'sweetalert2';
import { useAuth } from '../../context/AuthContext';
import { useAppContext } from '../../context/AppContext';
import type { ProductoFavorito } from '../../context/FavoritosContext';
import { useFavoritos } from '../../context/FavoritosContext';
import { STOCK_BAJO } from '../../datosProductosCarrito/ProductoCarrito';
import { agregarAlCarrito as agregarProductoAlCarrito } from '../../helpers/queries';
import type { CarritoBackend } from '../../datosProductosCarrito/TiposProductoCarrito';

// Tarjeta de producto reutilizable. Reproduce el diseño y el comportamiento
// de la tarjeta de GrillaProductos (catálogo del inicio): badge de stock,
// favorito con sesión y botón de compra visual.

const precioARS = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' });

interface TarjetaProductoProps {
  producto: ProductoFavorito;
  enFavoritos?: boolean;
}

const TarjetaProducto = ({ producto, enFavoritos = false }: TarjetaProductoProps) => {
  const favoritos = useFavoritos();
  const { isAuthenticated } = useAuth();
  const { setCantidadCarrito } = useAppContext();
  const [enCarrito, setEnCarrito] = useState(false);
  const [agregando, setAgregando] = useState(false);

  const NombreProducto = enFavoritos ? 'p' : 'h3';
  const esFavorito = favoritos.productos.some(({ _id }) => _id === producto._id);
  const agotado = producto.stock === 0;
  const stockBajo = producto.stock > 0 && producto.stock <= STOCK_BAJO;
  const textoStock = agotado ? 'Sin stock' : stockBajo ? `Quedan ${producto.stock}` : 'En stock';
  const textoCompra = agotado
    ? 'Agotado'
    : agregando
      ? 'Agregando…'
      : enCarrito
        ? 'En carrito'
        : 'Comprar';

  const agregarProducto = async () => {
    if (!isAuthenticated) {
      void Swal.fire({ text: 'Iniciá sesión para agregar productos al carrito.', icon: 'info' });
      return;
    }

    if (enCarrito || agregando || agotado) return;

    if (!/^[a-f\d]{24}$/i.test(producto._id)) {
      void Swal.fire({ text: 'Este producto no se puede agregar al carrito.', icon: 'info' });
      return;
    }

    setAgregando(true);

    try {
      const respuesta = await agregarProductoAlCarrito(producto._id, 1);

      if (!respuesta) {
        await Swal.fire({ text: 'No se pudo conectar con el servidor.', icon: 'error' });
        return;
      }

      const datos = await respuesta.json().catch(() => null);

      if (!respuesta.ok) {
        await Swal.fire({
          text: datos?.mensaje ?? 'No se pudo agregar el producto al carrito.',
          icon: 'error',
        });
        return;
      }

      const carrito = datos as CarritoBackend;
      const total = carrito.items.reduce(
        (acumulado, item) => acumulado + item.cantidad,
        0,
      );
      setCantidadCarrito(total);
      setEnCarrito(true);

      void Swal.fire({
        title: 'Agregado al carrito',
        text: producto.nombre,
        icon: 'success',
        timer: 1500,
        showConfirmButton: false,
      });
    } finally {
      setAgregando(false);
    }
  };

  return (
    <li className="relative flex min-w-0 flex-col overflow-hidden rounded-xl border border-black/10 bg-white transition duration-200 ease-out hover:translate-y-0.75 hover:scale-[0.99] hover:border-gris hover:shadow-[inset_0_2px_8px_rgba(161,161,166,0.5)]">
      <div className="relative grid aspect-square place-items-center overflow-hidden bg-hueso text-gris">
        {producto.imagen ? (
          <img src={producto.imagen} alt={producto.nombre} loading="lazy" className={enFavoritos ? 'absolute inset-0 size-full object-contain p-3' : 'size-full object-cover'} />
        ) : <FiPackage aria-hidden="true" className="size-10" />}
      </div>
      <span className={`absolute top-3 left-2 rounded-full px-2 py-1 text-[0.62rem] font-extrabold uppercase ${agotado ? 'bg-negro text-white' : stockBajo ? 'bg-coral text-negro' : 'bg-white text-negro'}`}>
        {textoStock}
      </span>
      <button
        type="button"
        aria-label={enFavoritos ? `Quitar ${producto.nombre} de favoritos` : `Favorito: ${producto.nombre}`}
        aria-pressed={esFavorito}
        disabled={favoritos.cargando || favoritos.guardando}
        className={`absolute top-2 right-2 z-10 grid place-items-center rounded-full border border-black/10 bg-white text-negro disabled:opacity-60 ${enFavoritos ? 'size-11' : 'size-9 aria-pressed:bg-lima'}`}
        onClick={() => {
          if (!isAuthenticated) {
            void Swal.fire({ text: 'Iniciá sesión para guardar favoritos.', icon: 'info' });
            return;
          }
          void favoritos.cambiarFavorito({ ...producto, imagen: producto.imagen ?? '' });
        }}
      >
        {enFavoritos || !esFavorito ? (
          <FiHeart aria-hidden="true" className={enFavoritos ? 'fill-coral text-coral' : undefined} />
        ) : <FiCheck aria-hidden="true" />}
      </button>
      <div className="flex flex-1 flex-col gap-2 p-3">
        {enFavoritos && <p className="text-[0.62rem] font-extrabold uppercase tracking-[0.12em] text-gris">{producto.categoria}</p>}
        <NombreProducto className="wrap-anywhere text-base leading-tight font-extrabold text-negro">
          <Link to={`/producto/${encodeURIComponent(producto._id)}`} className="after:absolute after:inset-0 focus-visible:underline">
            {producto.nombre}
          </Link>
        </NombreProducto>
        {!enFavoritos && <p className="text-xs text-negro/65">{producto.categoria}</p>}
        <p className={enFavoritos ? 'mt-auto font-titulo text-xl' : 'mt-auto font-extrabold'}>{precioARS.format(producto.precio)}</p>
        <button
          type="button"
          aria-label={`${textoCompra}: ${producto.nombre}`}
          aria-disabled={enCarrito || agotado || agregando}
          disabled={agotado || agregando}
          className={`relative z-10 flex min-h-11 items-center justify-center gap-1 ${enFavoritos ? 'rounded-full' : 'rounded-md'} bg-negro px-2 text-sm font-semibold text-white aria-disabled:bg-lima aria-disabled:text-negro disabled:bg-hueso disabled:text-negro/60`}
          onClick={() => void agregarProducto()}
        >
          {!agotado && enCarrito && <FiCheck aria-hidden="true" />}
          {textoCompra}
        </button>
      </div>
    </li>
  );
};

export default TarjetaProducto;
