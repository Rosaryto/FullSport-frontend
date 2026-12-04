import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { FiArrowRight } from 'react-icons/fi';
import type { Producto, RespuestaProductos } from '../../interfaces/Producto';
import { listarDestacados } from '../../helpers/queries';
import TarjetaProducto from '../products/TarjetaProducto';

// Página de productos destacados (los que el administrador marca en el panel)

const Destacados = () => {
  const [destacados, setDestacados] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);

  const cargarDestacados = async () => {
    setCargando(true);
    setError(false);
    const respuesta = await listarDestacados(100);
    if (respuesta && respuesta.status === 200) {
      const datos: RespuestaProductos = await respuesta.json();
      const productos: Producto[] = datos.productos.map((producto) => ({
        ...producto,
        categoria: producto.categoria ? producto.categoria.nombre : '',
      }));
      setDestacados(productos);
    } else {
      setError(true);
    }
    setCargando(false);
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    cargarDestacados();
  }, []);

  return (
    <main className="min-h-screen bg-hueso text-negro">
      {/* Encabezado negro, igual al de las páginas de categoría */}
      <section className="relative overflow-hidden bg-negro text-white">
        <div className="mx-auto max-w-7xl px-4 py-10 md:px-6 md:py-16 lg:px-16">
          <p className="text-xs text-gris">
            <Link to="/" className="hover:text-white">Inicio</Link>
            <span className="mx-2">/</span>
            <span className="text-lima">Destacados</span>
          </p>

          <h1 className="mt-6 font-titulo text-6xl uppercase leading-[0.95] md:text-8xl">
            Productos
            <br />
            <span className="text-lima">destacados</span>
          </h1>

          <p className="mt-5 max-w-md text-sm text-gris md:text-base">
            Lo que más recomendamos esta semana para entrenar en casa o en el gimnasio.
          </p>
        </div>

        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -bottom-10 hidden font-titulo text-[14rem] leading-none text-transparent md:block"
          style={{ WebkitTextStroke: '1px #2c2c2f' }}
        >
          TOP
        </span>
      </section>

      {/* Grilla de productos */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-8 md:py-12">
        {cargando && <p role="status">Cargando destacados…</p>}

        {!cargando && error && (
          <div role="alert">
            <p>No se pudieron cargar los destacados.</p>
            <button type="button" className="mt-2 underline" onClick={cargarDestacados}>
              Reintentar
            </button>
          </div>
        )}

        {!cargando && !error && destacados.length === 0 && (
          <div className="py-10 text-center">
            <p className="font-titulo text-3xl uppercase">Todavía no hay destacados</p>
            <Link
              to="/#productos"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-negro px-6 py-3 text-sm font-extrabold uppercase text-white transition hover:-translate-y-0.5"
            >
              Ver todos los productos <FiArrowRight />
            </Link>
          </div>
        )}

        {!cargando && !error && destacados.length > 0 && (
          <>
            <p className="mb-6 text-sm text-negro/70">
              {destacados.length} {destacados.length === 1 ? 'producto destacado' : 'productos destacados'}
            </p>
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
              {destacados.map((producto) => (
                <TarjetaProducto key={producto._id} producto={producto} />
              ))}
            </ul>
          </>
        )}
      </section>
    </main>
  );
};

export default Destacados;
