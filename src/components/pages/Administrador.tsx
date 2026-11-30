import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { cargarPaginaCatalogo, type ProductoCatalogo } from '../../helpers/catalogo';
import { confirmarCambioProducto } from '../../helpers/confirmarCambioProducto';
import { eliminarProducto } from '../../helpers/queries';

const LIMITE = 15;

const Administrador = () => {
  const { state } = useLocation();
  const [pagina, setPagina] = useState(1);
  const [catalogo, setCatalogo] = useState<Awaited<ReturnType<typeof cargarPaginaCatalogo>>>();
  const [cargando, setCargando] = useState(true);
  const [revision, setRevision] = useState(0);
  const [errorCarga, setErrorCarga] = useState('');
  const [errorBaja, setErrorBaja] = useState('');
  const [eliminando, setEliminando] = useState<string>();
  const [aviso, setAviso] = useState(state?.productoCreado ? 'Producto creado.' : '');

  useEffect(() => {
    const solicitud = new AbortController();
    cargarPaginaCatalogo(pagina, LIMITE, solicitud.signal)
      .then((datos) => {
        if (solicitud.signal.aborted) return;
        const ultimaPagina = Math.max(1, datos.totalPaginas);
        if (pagina > ultimaPagina) {
          setPagina(ultimaPagina);
          return;
        }
        setCatalogo(datos);
        setCargando(false);
      })
      .catch(() => {
        if (solicitud.signal.aborted) return;
        setErrorCarga('No se pudo cargar el catálogo.');
        setCargando(false);
      });

    return () => solicitud.abort();
  }, [pagina, revision]);

  const recargarCatalogo = () => {
    setErrorCarga('');
    setCargando(true);
    setRevision((actual) => actual + 1);
  };

  const cambiarPagina = (siguiente: number) => {
    setCargando(true);
    setPagina(siguiente);
  };

  const darDeBaja = async (producto: ProductoCatalogo) => {
    if (eliminando) return;
    setEliminando(producto._id);
    setErrorBaja('');
    setAviso('');
    try {
      const token = await confirmarCambioProducto(
        `Eliminar ${producto.nombre}`,
        'Eliminar producto',
        'El producto se eliminará del catálogo de forma permanente.',
      );
      if (!token) return;
      await eliminarProducto(producto._id, token);
      setAviso(`Se eliminó ${producto.nombre}.`);
      recargarCatalogo();
    } catch (fallo) {
      setErrorBaja(fallo instanceof Error ? fallo.message : 'No se pudo eliminar el producto.');
    } finally {
      setEliminando(undefined);
    }
  };

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-8 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-titulo text-4xl uppercase sm:text-5xl">Administrar productos</h1>
        <Link to="crear" className="rounded bg-lima px-4 py-2 font-bold">Crear producto</Link>
      </header>

      {aviso && <p role="status" className="mt-4 text-green-800">{aviso}</p>}
      {errorBaja && <p role="alert" className="mt-4 text-red-800">{errorBaja}</p>}
      {cargando && <p role="status" className="mt-6">Cargando productos…</p>}
      {errorCarga && (
        <div className="mt-6">
          <p role="alert" className="text-red-800">{errorCarga}</p>
          <button type="button" className="mt-2 font-semibold underline" onClick={recargarCatalogo}>
            Reintentar
          </button>
        </div>
      )}

      {!cargando && !errorCarga && catalogo && (
        catalogo.productos.length === 0 ? <p className="mt-6">No hay productos en el catálogo.</p> : (
          <>
            <ul className="mt-6 divide-y divide-gris/40 rounded-xl bg-white">
              {catalogo.productos.map((producto) => (
                <li key={producto._id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0 wrap-break-word">
                    <Link to={`/producto/${producto._id}`} className="font-semibold hover:underline">{producto.nombre}</Link>
                    <p className="text-sm text-neutral-700">{producto.categoria} · Stock {producto.stock}</p>
                  </div>
                  <button type="button" disabled={Boolean(eliminando)} onClick={() => void darDeBaja(producto)}
                    aria-label={`Eliminar ${producto.nombre}`}
                    className="rounded border border-red-800 px-3 py-1.5 font-semibold text-red-800 disabled:opacity-50">
                    {eliminando === producto._id ? 'Baja en curso…' : 'Eliminar'}
                  </button>
                </li>
              ))}
            </ul>
            {catalogo.totalPaginas > 1 && (
              <nav aria-label="Páginas de productos" className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <button type="button" disabled={pagina === 1 || Boolean(eliminando)} onClick={() => cambiarPagina(pagina - 1)}
                  className="rounded border px-3 py-1.5 disabled:opacity-40">Anterior</button>
                <span>Página {pagina} de {catalogo.totalPaginas}</span>
                <button type="button" disabled={pagina >= catalogo.totalPaginas || Boolean(eliminando)} onClick={() => cambiarPagina(pagina + 1)}
                  className="rounded border px-3 py-1.5 disabled:opacity-40">Siguiente</button>
              </nav>
            )}
          </>
        )
      )}
    </main>
  );
};

export default Administrador;
