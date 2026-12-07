import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { FiArrowLeft, FiArrowRight } from 'react-icons/fi';
import type { Producto, RespuestaProductos } from '../../../interfaces/Producto';
import { listarDestacados } from '../../../helpers/queries';
import { STOCK_BAJO } from '../../../datosProductosCarrito/ProductoCarrito';

// P02 · Slider de productos destacados del inicio

const beneficios = ['Envíos a todo el país', 'Pagás con Mercado Pago', 'Cambios hasta 30 días'];

const SliderDestacados = () => {
  const [destacados, setDestacados] = useState<Producto[]>([]);
  const [actual, setActual] = useState(0);

  // Trae del backend los productos que el administrador marcó como destacados
  const cargarDestacados = async () => {
    const respuesta = await listarDestacados();
    if (respuesta && respuesta.status === 200) {
      const datos: RespuestaProductos = await respuesta.json();
      const productos: Producto[] = datos.productos.map((producto) => ({
        ...producto,
        categoria: producto.categoria ? producto.categoria.nombre : '',
      }));
      setDestacados(productos);
    }
  };

  useEffect(() => {
    cargarDestacados();
  }, []);

  const siguiente = () => {
    setActual(actual === destacados.length - 1 ? 0 : actual + 1);
  };

  const anterior = () => {
    setActual(actual === 0 ? destacados.length - 1 : actual - 1);
  };

  // Pasa solo cada 5 segundos. Si la persona toca una flecha, el tiempo vuelve a empezar.
  useEffect(() => {
    if (destacados.length < 2) return;
    const intervalo = setInterval(() => {
      setActual((indice) => (indice === destacados.length - 1 ? 0 : indice + 1));
    }, 5000);
    return () => clearInterval(intervalo);
  }, [actual, destacados.length]);

  if (destacados.length === 0) return null;

  const producto = destacados[actual];
  const stockBajo = producto.stock > 0 && producto.stock <= STOCK_BAJO;
  const numero = (valor: number) => String(valor).padStart(2, '0');

  return (
    <section id="destacados" className="scroll-mt-16 overflow-hidden bg-negro text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-6 px-4 py-10 md:grid-cols-2 md:gap-10 md:px-6 md:py-16 lg:px-16">
        {/* Textos */}
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-lima px-3 py-1 text-[0.65rem] font-extrabold uppercase tracking-widest text-lima md:text-xs">
            <span className="size-1.5 rounded-full bg-lima"></span>
            Destacado de la semana
          </span>

          <h1 className="mt-5 font-titulo text-6xl uppercase leading-[0.95] md:text-7xl lg:text-8xl">
            Entrená
            <br />
            sin <span className="text-lima">límites</span>
          </h1>

          <p className="mt-5 max-w-md text-sm text-gris md:text-base">
            Mancuernas, bandas elásticas, ropa técnica y todo lo que necesitás para entrenar a tu
            ritmo, en casa o en el gimnasio.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              to={`/producto/${producto._id}`}
              className="inline-flex items-center gap-2 rounded-full bg-lima px-6 py-3 text-sm font-extrabold uppercase text-negro transition hover:-translate-y-0.5"
            >
              Comprar ahora <FiArrowRight />
            </Link>
            <Link
              to="/destacados"
              className="hidden rounded-full border border-borde-oscuro px-6 py-3 text-sm font-semibold text-white transition hover:border-gris md:inline-block"
            >
              Ver destacados
            </Link>
          </div>

          <ul className="mt-10 hidden flex-wrap gap-x-6 gap-y-2 text-xs text-gris md:flex">
            {beneficios.map((beneficio) => (
              <li key={beneficio} className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-lima"></span>
                {beneficio}
              </li>
            ))}
          </ul>
        </div>

        {/* Producto que se está mostrando */}
        <div className="relative flex min-h-64 items-center justify-center md:min-h-96">
          <div className="absolute size-64 rounded-full bg-lima opacity-90 blur-2xl md:size-96"></div>
          <img
            key={producto._id}
            src={producto.imagen}
            alt={producto.nombre}
            className="aparecer relative w-72 md:w-full md:max-w-md"
          />

          <div
            key={`tarjeta-${producto._id}`}
            className="aparecer absolute bottom-4 left-0 hidden rounded-xl border border-borde-oscuro bg-negro/90 px-4 py-3 md:block"
          >
            <p className="text-[0.6rem] font-extrabold uppercase tracking-widest text-lima">
              Producto destacado
            </p>
            <p className="mt-1 text-sm font-semibold">{producto.nombre}</p>
            <div className="mt-1 flex items-center gap-3">
              <span className="font-titulo text-2xl">$ {producto.precio.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</span>
              {stockBajo && (
                <span className="rounded-full bg-coral px-2 py-0.5 text-[0.6rem] font-extrabold uppercase text-negro">
                  Quedan {producto.stock}
                </span>
              )}
              {producto.stock === 0 && (
                <span className="rounded-full bg-gris px-2 py-0.5 text-[0.6rem] font-extrabold uppercase text-negro">
                  Sin stock
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Controles: rayitas, número y flechas */}
        <div className="flex items-center justify-between gap-4 md:col-start-2 md:justify-end">
          <div className="flex items-center gap-1.5">
            {destacados.map((item, indice) => (
              <button
                key={item._id}
                onClick={() => setActual(indice)}
                aria-label={`Ver destacado ${indice + 1}`}
                className={`h-1 rounded-full transition-all ${
                  indice === actual ? 'w-10 bg-lima' : 'w-5 bg-borde-oscuro hover:bg-gris'
                }`}
              ></button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden font-titulo text-xl md:inline">
              {numero(actual + 1)} <span className="text-gris">/ {numero(destacados.length)}</span>
            </span>
            <button
              onClick={anterior}
              aria-label="Destacado anterior"
              className="grid size-11 place-items-center rounded-full border border-borde-oscuro transition hover:border-gris"
            >
              <FiArrowLeft />
            </button>
            <button
              onClick={siguiente}
              aria-label="Destacado siguiente"
              className="grid size-11 place-items-center rounded-full bg-white text-negro transition hover:bg-lima"
            >
              <FiArrowRight />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SliderDestacados;
