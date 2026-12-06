import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { FiCheck, FiHeart, FiPackage } from 'react-icons/fi';
import Swal from 'sweetalert2';
import { useAuth } from '../../context/AuthContext';
import { useAppContext } from '../../context/AppContext';
import { useFavoritos } from '../../context/FavoritosContext';
import { cargarPaginaCatalogo } from '../../helpers/catalogo';
import { agregarAlCarrito as agregarProductoAlCarrito } from '../../helpers/queries';
import type { CarritoBackend } from '../../datosProductosCarrito/TiposProductoCarrito';

const precioARS = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' });

const obtenerLimite = () => {
  if (window.innerWidth >= 1024) return 15;
  return window.innerWidth >= 768 ? 12 : 10;
};

const GrillaProductos = () => {
  const [limite, setLimite] = useState(obtenerLimite);
  const [pagina, setPagina] = useState(1);
  const favoritos = useFavoritos();
  const { isAuthenticated } = useAuth();
  const { setCantidadCarrito } = useAppContext();
  const [carrito, setCarrito] = useState(() => new Set<string>());
  const [agregando, setAgregando] = useState(() => new Set<string>());

  const agregarProducto = async (productoId: string, nombre: string) => {
    if (!isAuthenticated) {
      void Swal.fire({ text: 'Iniciá sesión para agregar productos al carrito.', icon: 'info' });
      return;
    }

    if (carrito.has(productoId) || agregando.has(productoId)) return;

    setAgregando((actual) => new Set([...actual, productoId]));

    try {
      const respuesta = await agregarProductoAlCarrito(productoId, 1);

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

      const carritoActualizado = datos as CarritoBackend;
      const total = carritoActualizado.items.reduce(
        (acumulado, item) => acumulado + item.cantidad,
        0,
      );
      setCantidadCarrito(total);
      setCarrito((actual) => new Set([...actual, productoId]));

      void Swal.fire({
        title: 'Agregado al carrito',
        text: nombre,
        icon: 'success',
        timer: 1500,
        showConfirmButton: false,
      });
    } finally {
      setAgregando((actual) => {
        const siguiente = new Set(actual);
        siguiente.delete(productoId);
        return siguiente;
      });
    }
  };

  useEffect(() => {
    const actualizarLimite = () => {
      const nuevoLimite = obtenerLimite();
      if (nuevoLimite === limite) return;
      setLimite(nuevoLimite);
      setPagina(1);
    };

    window.addEventListener('resize', actualizarLimite);
    return () => window.removeEventListener('resize', actualizarLimite);
  }, [limite]);

  const [intento, setIntento] = useState(0);
  const [resultado, setResultado] = useState<
    { pagina: number; limite: number; intento: number; datos: Awaited<ReturnType<typeof cargarPaginaCatalogo>> | null }
  >();

  useEffect(() => {
    const solicitud = new AbortController();
    cargarPaginaCatalogo(pagina, limite, solicitud.signal)
      .then((datos) => {
        if (solicitud.signal.aborted) return;
        const ultimaPagina = Math.max(1, datos.totalPaginas);
        if (pagina > ultimaPagina) {
          setPagina(ultimaPagina);
          return;
        }
        setResultado({ pagina, limite, intento, datos });
      })
      .catch(() => {
        if (!solicitud.signal.aborted) setResultado({ pagina, limite, intento, datos: null });
      });
    return () => solicitud.abort();
  }, [pagina, limite, intento]);

  const datos = resultado?.pagina === pagina && resultado.limite === limite && resultado.intento === intento
    ? resultado.datos
    : undefined;

  return (
    <section id="productos" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-8 sm:px-8" aria-labelledby="titulo-productos" aria-busy={datos === undefined}>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
        <h2 id="titulo-productos" className="font-titulo text-3xl uppercase sm:text-4xl">Productos</h2>
        {datos && datos.total > 0 && (
          <p className="text-sm text-negro/70">Mostrando {datos.productos.length} de {datos.total} productos</p>
        )}
      </div>
      {favoritos.error && (
        <div className="mb-4">
          <p role="alert" className="text-sm text-red-800">{favoritos.error}</p>
          <button type="button" onClick={favoritos.recargar} className="text-sm underline">Recargar favoritos</button>
        </div>
      )}
      {datos === undefined && <p role="status">Cargando productos…</p>}
      {datos === null && (
        <div role="alert">
          <p>No se pudieron cargar los productos.</p>
          <button type="button" className="mt-2 underline" onClick={() => setIntento(intento + 1)}>
            Reintentar
          </button>
        </div>
      )}
      {datos && (
        <>
          {datos.productos.length === 0 && <p>Todavía no hay productos en el catálogo.</p>}
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-5">
            {datos.productos.map((producto) => {
              const enCarrito = carrito.has(producto._id);
              const agregandoProducto = agregando.has(producto._id);
              const esFavorito = favoritos.productos.some(({ _id }) => _id === producto._id);
              const agotado = producto.stock === 0;
              const stockBajo = producto.stock > 0 && producto.stock <= 3;
              const textoStock = agotado ? 'Sin stock' : stockBajo ? `Quedan ${producto.stock}` : 'En stock';
              const textoCompra = agotado
                ? 'Agotado'
                : agregandoProducto
                  ? 'Agregando…'
                  : enCarrito
                    ? 'En carrito'
                    : 'Comprar';

              return (
                <li key={producto._id} className="relative flex min-w-0 flex-col overflow-hidden rounded-xl border border-black/10 bg-white">
                  <div className="grid aspect-square place-items-center overflow-hidden bg-hueso text-gris">
                    {producto.imagen ? (
                      <img src={producto.imagen} alt={producto.nombre} loading="lazy" className="size-full object-cover" />
                    ) : <FiPackage aria-hidden="true" className="size-10" />}
                  </div>
                  <span className={`absolute top-3 left-2 rounded-full px-2 py-1 text-[0.62rem] font-extrabold uppercase ${agotado ? 'bg-negro text-white' : stockBajo ? 'bg-coral text-negro' : 'bg-white text-negro'}`}>
                    {textoStock}
                  </span>
                  <button
                    type="button"
                    aria-label={`Favorito: ${producto.nombre}`}
                    aria-pressed={esFavorito}
                    disabled={favoritos.cargando || favoritos.guardando}
                    className="absolute top-2 right-2 z-10 grid size-11 place-items-center rounded-full border border-black/10 bg-white text-negro disabled:opacity-60"
                    onClick={() => {
                      if (!isAuthenticated) {
                        void Swal.fire({ text: 'Iniciá sesión para guardar favoritos.', icon: 'info' });
                        return;
                      }
                      void favoritos.cambiarFavorito({ ...producto, imagen: producto.imagen ?? '' });
                    }}
                  >
                    <FiHeart aria-hidden="true" className={esFavorito ? 'fill-coral text-coral' : undefined} />
                  </button>
                  <div className="flex flex-1 flex-col gap-2 p-3">
                    <p className="text-[0.62rem] font-extrabold uppercase tracking-[0.12em] text-gris">{producto.categoria}</p>
                    <p className="break-words text-base leading-tight font-extrabold text-negro">
                      <Link to={`/producto/${encodeURIComponent(producto._id)}`} className="after:absolute after:inset-0 focus-visible:underline">
                        {producto.nombre}
                      </Link>
                    </p>
                    <p className="mt-auto font-titulo text-xl text-negro">{precioARS.format(producto.precio)}</p>
                    <button
                      type="button"
                      aria-label={`${textoCompra}: ${producto.nombre}`}
                      aria-disabled={enCarrito || agotado || agregandoProducto}
                      disabled={agotado || agregandoProducto}
                      className="relative z-10 flex min-h-11 items-center justify-center gap-1 rounded-full bg-negro px-2 text-sm font-semibold text-white aria-disabled:bg-lima aria-disabled:text-negro disabled:bg-hueso disabled:text-negro/60"
                      onClick={() => void agregarProducto(producto._id, producto.nombre)}
                    >
                      {!agotado && enCarrito && <FiCheck aria-hidden="true" />}
                      {textoCompra}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
      {resultado?.datos && resultado.datos.totalPaginas > 1 && (
        <nav aria-label="Paginación de productos" className="mt-6 flex flex-wrap items-center justify-center gap-3 text-sm">
          <button type="button" disabled={datos === undefined || pagina === 1} onClick={() => setPagina(pagina - 1)} className="min-h-11 rounded-full bg-lima px-6 text-sm font-extrabold uppercase text-negro transition hover:-translate-y-0.5 disabled:opacity-40 disabled:hover:translate-y-0">
            Anterior
          </button>
          <span aria-live="polite">Página {pagina} de {resultado.datos.totalPaginas}</span>
          <button type="button" disabled={datos === undefined || pagina >= resultado.datos.totalPaginas} onClick={() => setPagina(pagina + 1)} className="min-h-11 rounded-full bg-lima px-6 text-sm font-extrabold uppercase text-negro transition hover:-translate-y-0.5 disabled:opacity-40 disabled:hover:translate-y-0">
            Siguiente
          </button>
        </nav>
      )}
    </section>
  );
};

export default GrillaProductos;
