import { useEffect, useState, useSyncExternalStore } from 'react';
import { FiCheck, FiHeart, FiPackage } from 'react-icons/fi';
import { useAppContext } from '../../context/AppContext';
import { cargarPaginaCatalogo } from '../../helpers/catalogo';

const pantallaTablet = '(min-width: 48rem)';
const pantallaEscritorio = '(min-width: 64rem)';
const precioARS = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' });

const obtenerLimite = () => {
  if (window.matchMedia(pantallaEscritorio).matches) return 15;
  return window.matchMedia(pantallaTablet).matches ? 12 : 10;
};

const suscribirPantalla = (actualizar: () => void) => {
  const pantallas = [window.matchMedia(pantallaTablet), window.matchMedia(pantallaEscritorio)];
  pantallas.forEach((pantalla) => pantalla.addEventListener('change', actualizar));
  return () => pantallas.forEach((pantalla) => pantalla.removeEventListener('change', actualizar));
};

const GrillaPaginada = ({ limite }: { limite: number }) => {
  const { carrito, favoritos, agregarAlCarrito, alternarFavorito } = useAppContext();
  const [pagina, setPagina] = useState(1);
  const [intento, setIntento] = useState(0);
  const [resultado, setResultado] = useState<
    { pagina: number; intento: number; datos: Awaited<ReturnType<typeof cargarPaginaCatalogo>> | null }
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
        setResultado({ pagina, intento, datos });
      })
      .catch(() => {
        if (!solicitud.signal.aborted) setResultado({ pagina, intento, datos: null });
      });
    return () => solicitud.abort();
  }, [pagina, limite, intento]);

  const datos = resultado?.pagina === pagina && resultado.intento === intento
    ? resultado.datos
    : undefined;

  return (
    <section aria-labelledby="titulo-productos" aria-busy={datos === undefined}>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
        <h2 id="titulo-productos" className="font-titulo text-3xl uppercase sm:text-4xl">Productos</h2>
        {datos && datos.total > 0 && (
          <p className="text-sm text-negro/70">Mostrando {datos.productos.length} de {datos.total} productos</p>
        )}
      </div>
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
              const esFavorito = favoritos.has(producto._id);
              const agotado = producto.stock === 0;
              const stockBajo = producto.stock > 0 && producto.stock <= 3;
              const textoStock = agotado ? 'Sin stock' : stockBajo ? `Quedan ${producto.stock}` : 'En stock';
              const textoCompra = agotado ? 'Agotado' : enCarrito ? 'En carrito' : 'Comprar';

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
                    className="absolute top-2 right-2 grid size-11 place-items-center rounded-full border border-black/10 bg-white text-negro aria-pressed:bg-lima"
                    onClick={() => alternarFavorito(producto._id)}
                  >
                    {esFavorito ? <FiCheck aria-hidden="true" /> : <FiHeart aria-hidden="true" />}
                  </button>
                  <div className="flex flex-1 flex-col gap-2 p-3">
                    <h3 className="break-words text-base leading-tight font-extrabold text-negro">{producto.nombre}</h3>
                    <p className="text-xs text-negro/65">{producto.categoria}</p>
                    <p className="mt-auto font-extrabold">{precioARS.format(producto.precio)}</p>
                    <button
                      type="button"
                      aria-label={`${textoCompra}: ${producto.nombre}`}
                      aria-disabled={enCarrito || agotado}
                      disabled={agotado}
                      className="flex min-h-11 items-center justify-center gap-1 rounded-md bg-negro px-2 text-sm font-semibold text-white aria-disabled:bg-lima aria-disabled:text-negro disabled:bg-hueso disabled:text-negro/60"
                      onClick={() => { if (!enCarrito && !agotado) agregarAlCarrito(producto._id); }}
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
          <button type="button" disabled={datos === undefined || pagina === 1} onClick={() => setPagina(pagina - 1)} className="min-h-11 rounded-md border px-3 font-semibold disabled:opacity-40">
            Anterior
          </button>
          <span aria-live="polite">Página {pagina} de {resultado.datos.totalPaginas}</span>
          <button type="button" disabled={datos === undefined || pagina >= resultado.datos.totalPaginas} onClick={() => setPagina(pagina + 1)} className="min-h-11 rounded-md border px-3 font-semibold disabled:opacity-40">
            Siguiente
          </button>
        </nav>
      )}
    </section>
  );
};

const GrillaProductos = () => {
  const limite = useSyncExternalStore(suscribirPantalla, obtenerLimite);
  return <GrillaPaginada key={limite} limite={limite} />;
};

export default GrillaProductos;
