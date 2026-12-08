import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import Swal from 'sweetalert2';
import { FiHeart, FiMinus, FiPackage, FiPlus } from 'react-icons/fi';
import {
  agregarAlCarrito as agregarProductoAlCarrito,
  listarProductos,
  obtenerProducto,
} from '../../helpers/queries';
import type { Producto } from '../../interfaces/Producto';
import type { CarritoBackend } from '../../datosProductosCarrito/TiposProductoCarrito';
import { useAuth } from '../../context/AuthContext';
import { useFavoritos } from '../../context/FavoritosContext';
import { useAppContext } from '../../context/AppContext';
import { ENVIO_GRATIS_DESDE, STOCK_BAJO } from '../../datosProductosCarrito/ProductoCarrito';

// P07 · Detalle de producto · Ricardo

// El backend devuelve la categoría como objeto { _id, nombre }.
// Los productos de prueba la tienen como texto.
type ProductoDetalle = Omit<Producto, 'categoria'> & {
  categoria: string | { _id: string; nombre: string };
};

const nombreCategoria = (producto: ProductoDetalle) =>
  typeof producto.categoria === 'string' ? producto.categoria : producto.categoria.nombre;

const idCategoria = (producto: ProductoDetalle) =>
  typeof producto.categoria === 'string' ? '' : producto.categoria._id;

// Tarjeta chica de "También te puede servir" (se repite por cada producto)
const TarjetaRelacionado = ({ producto }: { producto: Producto }) => {
  return (
    <Link
      to={`/producto/${producto._id}`}
      className="overflow-hidden rounded-3xl bg-white text-negro transition hover:-translate-y-1"
    >
      <div className="flex h-40 items-center justify-center bg-hueso/60 p-4 md:h-48">
        {producto.imagen ? (
          <img src={producto.imagen} alt={producto.nombre} className="h-full object-contain" />
        ) : (
          <FiPackage aria-hidden="true" className="size-12 text-gris" />
        )}
      </div>
      <div className="flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <p className="text-sm font-semibold">{producto.nombre}</p>
        <p className="font-titulo text-xl whitespace-nowrap">
          $ {producto.precio.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
        </p>
      </div>
    </Link>
  );
};

const DetalleProducto = () => {
  const { id } = useParams();
  const { setCantidadCarrito } = useAppContext();
  const { isAuthenticated } = useAuth();
  const favoritos = useFavoritos();

  const [producto, setProducto] = useState<ProductoDetalle | null>(null);
  const [relacionados, setRelacionados] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [cantidad, setCantidad] = useState(1);

  // Pide productos al backend (si falla devuelve una lista vacía)
  const pedirProductos = async (categoria: string) => {
    try {
      const respuesta = await listarProductos(1, 8, '', categoria);
      if (respuesta && respuesta.status === 200) {
        const datos = await respuesta.json();
        return datos.productos as Producto[];
      }
    } catch (error) {
      console.error(error);
    }
    return [];
  };

  const cargarRelacionados = async (actual: ProductoDetalle) => {
    // Primero los de la misma categoría
    let lista = (await pedirProductos(idCategoria(actual))).filter(
      (item) => item._id !== actual._id
    );
    // Si no llegan a 4, se completa con otros productos de la tienda
    if (lista.length < 4) {
      const otros = await pedirProductos('');
      const extra = otros.filter(
        (item) => item._id !== actual._id && !lista.some((elegido) => elegido._id === item._id)
      );
      lista = [...lista, ...extra];
    }
    setRelacionados(lista.slice(0, 4));
  };

  const cargarProducto = async () => {
    setCargando(true);
    setCantidad(1);

    let encontrado: ProductoDetalle | null = null;
    try {
      const respuesta = await obtenerProducto(id ?? '');
      if (respuesta && respuesta.status === 200) {
        encontrado = await respuesta.json();
      }
    } catch (error) {
      console.error(error);
    }

    setProducto(encontrado);
    setCargando(false);
    if (encontrado) cargarRelacionados(encontrado);
  };

  useEffect(() => {
    cargarProducto();
    window.scrollTo(0, 0);
  }, [id]);

  const restar = () => {
    if (cantidad > 1) setCantidad(cantidad - 1);
  };

  const sumar = () => {
    if (producto && cantidad < producto.stock) setCantidad(cantidad + 1);
  };

  const agregarAlCarrito = async () => {
    if (!producto) return;

    if (!isAuthenticated) {
      void Swal.fire({ text: 'Iniciá sesión para agregar productos al carrito.', icon: 'info' });
      return;
    }

    if (!/^[a-f\d]{24}$/i.test(producto._id)) {
      void Swal.fire({ text: 'Este producto de prueba no se puede agregar al carrito.', icon: 'info' });
      return;
    }

    const respuesta = await agregarProductoAlCarrito(producto._id, cantidad);

    if (!respuesta) {
      void Swal.fire({ text: 'No se pudo conectar con el servidor.', icon: 'error' });
      return;
    }

    const datos = await respuesta.json().catch(() => null);

    if (!respuesta.ok) {
      void Swal.fire({
        text: datos?.mensaje ?? 'No se pudo agregar el producto al carrito.',
        icon: 'error',
      });
      return;
    }

    const carrito = datos as CarritoBackend;
    const total = carrito.items.reduce((acumulado, item) => acumulado + item.cantidad, 0);
    setCantidadCarrito(total);

    void Swal.fire({
      title: 'Agregado al carrito',
      text: `${cantidad} x ${producto.nombre}`,
      icon: 'success',
      timer: 1800,
      showConfirmButton: false,
    });
  };

  const favoritoDisponible = producto !== null && /^[a-f\d]{24}$/i.test(producto._id);
  const esFavorito = favoritos.productos.some(({ _id }) => _id === producto?._id);
  const cambiarFavorito = () => {
    if (!producto || !favoritoDisponible) return;
    if (!isAuthenticated) {
      void Swal.fire({ text: 'Iniciá sesión para guardar favoritos.', icon: 'info' });
      return;
    }
    void favoritos.cambiarFavorito({ ...producto, categoria: nombreCategoria(producto) });
  };

  if (cargando) {
    return (
      <main className="min-h-screen bg-hueso px-4 py-20 text-center text-gris">Cargando producto...</main>
    );
  }

  if (!producto) {
    return (
      <main className="min-h-screen bg-hueso px-4 py-20 text-center text-negro">
        <h1 className="font-titulo text-5xl uppercase">Producto no encontrado</h1>
        <p className="mt-3 text-gris">Puede que ya no esté en el catálogo.</p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-full bg-negro px-8 py-3 font-bold uppercase text-lima"
        >
          Volver al inicio
        </Link>
      </main>
    );
  }

  const sinStock = producto.stock === 0;
  const stockBajo = producto.stock > 0 && producto.stock <= STOCK_BAJO;

  return (
    <main className="min-h-screen bg-hueso text-negro">
      <section className="mx-auto max-w-7xl px-4 py-6 md:px-6 lg:px-16">
        {/* Migas de pan */}
        <nav className="text-sm text-gris">
          <Link to="/" className="hover:text-negro">
            Inicio
          </Link>
          <span className="mx-2">/</span>
          <span>{nombreCategoria(producto)}</span>
          <span className="mx-2">/</span>
          <span className="font-semibold text-negro">{producto.nombre}</span>
        </nav>

        <div className="mt-6 grid gap-8 md:grid-cols-2 lg:gap-14">
          {/* Imagen */}
          <div className="relative flex aspect-square items-center justify-center rounded-[2rem] bg-white p-8">
            {stockBajo && (
              <span className="absolute left-5 top-5 z-10 rounded-full bg-coral px-3 py-1 text-xs font-extrabold uppercase text-white">
                Quedan {producto.stock}
              </span>
            )}
            {sinStock && (
              <span className="absolute left-5 top-5 z-10 rounded-full bg-negro px-3 py-1 text-xs font-extrabold uppercase text-white">
                Sin stock
              </span>
            )}
            {producto.destacado && (
              <span className="absolute right-5 top-5 z-10 rounded-full bg-negro px-3 py-1 text-xs font-extrabold uppercase text-lima">
                ★ Destacado
              </span>
            )}
            <div className="absolute size-3/4 rounded-full bg-lima/60"></div>
            {producto.imagen ? (
              <img
                src={producto.imagen}
                alt={producto.nombre}
                className="relative max-h-full w-full object-contain"
              />
            ) : (
              <FiPackage aria-hidden="true" className="relative size-24 text-gris" />
            )}
          </div>

          {/* Datos del producto */}
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-gris">
              {nombreCategoria(producto)}
            </p>
            <h1 className="mt-2 font-titulo text-5xl uppercase leading-none md:text-6xl lg:text-7xl">
              {producto.nombre}
            </h1>
            <p className="mt-4 font-titulo text-4xl md:text-5xl">
              $ {producto.precio.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
            </p>
            <p className="mt-4 leading-relaxed text-negro/70">{producto.descripcion}</p>

            <p className="mt-6 text-sm font-semibold">Cantidad</p>
            <div className="mt-2 inline-flex items-center gap-5 rounded-full border border-negro px-4 py-2">
              <button
                type="button"
                onClick={restar}
                disabled={cantidad === 1 || sinStock}
                aria-label="Restar uno"
                className="disabled:opacity-30"
              >
                <FiMinus />
              </button>
              <span className="w-6 text-center font-titulo text-2xl">{sinStock ? 0 : cantidad}</span>
              <button
                type="button"
                onClick={sumar}
                disabled={cantidad >= producto.stock}
                aria-label="Sumar uno"
                className="disabled:opacity-30"
              >
                <FiPlus />
              </button>
            </div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={agregarAlCarrito}
                disabled={sinStock}
                className="flex-1 rounded-full bg-negro px-8 py-4 font-extrabold uppercase text-lima transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:bg-gris/40 disabled:text-gris"
              >
                {sinStock ? 'Agotado' : 'Agregar al carrito'}
              </button>
              <button
                type="button"
                onClick={cambiarFavorito}
                aria-pressed={esFavorito}
                disabled={!favoritoDisponible || favoritos.cargando || favoritos.guardando}
                title={favoritoDisponible ? undefined : 'Este producto no está disponible para guardar'}
                className={`flex items-center justify-center gap-2 rounded-full border px-6 py-4 font-semibold transition ${
                  esFavorito ? 'border-coral text-coral' : 'border-negro hover:bg-white'
                }`}
              >
                <FiHeart className={esFavorito ? 'fill-coral' : ''} />
                Favorito
              </button>
              {favoritos.error && (
                <div>
                  <p role="alert" className="text-sm text-red-800">{favoritos.error}</p>
                  <button type="button" onClick={favoritos.recargar} className="text-sm underline">Recargar favoritos</button>
                </div>
              )}
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3 text-xs md:text-sm">
              <div className="rounded-xl bg-white p-3">
                <p className="font-semibold">Envío</p>
                <p className="text-gris">
                  Gratis desde $ {ENVIO_GRATIS_DESDE.toLocaleString('es-AR')}
                </p>
              </div>
              <div className="rounded-xl bg-white p-3">
                <p className="font-semibold">Pago</p>
                <p className="text-gris">Mercado Pago</p>
              </div>
              <div className="rounded-xl bg-white p-3">
                <p className="font-semibold">Cambios</p>
                <p className="text-gris">Hasta 30 días</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {relacionados.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-16 pt-6 md:px-6 lg:px-16">
          <h2 className="font-titulo text-4xl uppercase md:text-5xl">También te puede servir</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {relacionados.map((item) => (
              <TarjetaRelacionado key={item._id} producto={item} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
};

export default DetalleProducto;