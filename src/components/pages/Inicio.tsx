import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { FiCheck, FiChevronLeft, FiChevronRight, FiPackage } from 'react-icons/fi';
import GrillaProductos from '../products/GrillaProductos';
import { useAppContext } from '../../context/AppContext';
import { cargarDestacados, type SlideDestacado } from '../../helpers/catalogo';

// Última carga exitosa o fallida; se guarda junto al intento que la disparó
// para derivar el estado vigente (patrón de GrillaProductos: el estado de
// carga se deriva, no se setea en el efecto).
interface ResultadoSlider {
  intento: number;
  error: boolean;
  slides: SlideDestacado[];
}

const precioARS = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' });
const TEXTO_PAGOS = 'Aceptamos tarjetas y Mercado Pago · Hasta 6 cuotas sin interés';
const INTERVALO_AUTOREPRODUCCION = 5000;

const Inicio = () => {
  const { hash, key } = useLocation();
  const { carrito, agregarAlCarrito } = useAppContext();

  const [resultado, setResultado] = useState<ResultadoSlider>();
  const [intento, setIntento] = useState(0);
  const [indice, setIndice] = useState(0);
  const [pausado, setPausado] = useState(false);

  // Carga de los 4 slides con los productos destacados de la base de datos
  // (con fallback al catálogo si todavía no hay destacados; ver catalogo.ts).
  useEffect(() => {
    const solicitud = new AbortController();

    cargarDestacados(solicitud.signal)
      .then((slides) => {
        if (solicitud.signal.aborted) return;
        setResultado({ intento, error: false, slides });
      })
      .catch(() => {
        if (solicitud.signal.aborted) return;
        setResultado({ intento, error: true, slides: [] });
      });

    return () => solicitud.abort();
  }, [intento]);

  // Resultado que corresponde a la carga vigente; si aún no está listo,
  // significa que hay una carga en curso.
  const resultadoActual = resultado?.intento === intento ? resultado : undefined;
  const cargando = resultadoActual === undefined;
  const error = resultadoActual?.error ?? false;
  const slides = resultadoActual?.slides ?? [];

  // Reproducción automática: se pausa con el hover o el foco del slider.
  useEffect(() => {
    if (pausado || slides.length <= 1) return;
    const temporal = window.setInterval(() => {
      setIndice((actual) => (actual + 1) % slides.length);
    }, INTERVALO_AUTOREPRODUCCION);
    return () => window.clearInterval(temporal);
  }, [pausado, slides.length]);

  // Scroll al catálogo cuando la ruta llega con #destacados.
  useEffect(() => {
    if (hash === '#destacados') document.getElementById('destacados')?.scrollIntoView();
  }, [hash, key]);

  const haySlides = !error && slides.length > 0;
  const indiceSeguro = haySlides ? indice % slides.length : 0;
  const slideActual = haySlides ? slides[indiceSeguro] : null;

  // Valores derivados del slide activo (null mientras no haya nada que mostrar)
  const enCarrito = slideActual ? carrito.has(slideActual._id) : false;
  const agotado = slideActual?.stock === 0;
  const textoStock = !slideActual
    ? ''
    : agotado
      ? 'Sin stock'
      : slideActual.stock <= 3
        ? `Quedan ${slideActual.stock}`
        : 'En stock';
  const textoCompra = !slideActual ? '' : agotado ? 'Agotado' : enCarrito ? 'En carrito' : 'Comprar';
  const descripcionSlide = slideActual
    ? slideActual.descripcion ?? `${slideActual.categoria} · ${textoStock}`
    : '';

  const navegar = (desplazamiento: number) => {
    if (slides.length === 0) return;
    setIndice((actual) => (actual + desplazamiento + slides.length) % slides.length);
  };

  const bloqueError = (
    <div role="alert" className="flex flex-col items-center gap-3 px-4 py-16 text-center sm:px-8">
      <p className="font-titulo text-2xl uppercase text-coral sm:text-3xl">
        No se pudieron cargar los destacados
      </p>
      <p className="max-w-md text-sm text-gris sm:text-base">
        No se pudo conectar con la base de datos. Probá de nuevo en unos segundos.
      </p>
      <button
        type="button"
        className="min-h-11 rounded-md bg-lima px-6 text-sm font-extrabold uppercase text-negro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        onClick={() => setIntento((valor) => valor + 1)}
      >
        Reintentar
      </button>
    </div>
  );

  return (
    <main className="min-h-screen bg-linear-to-b from-negro via-hueso to-hueso">
      <h1 className="sr-only">Inicio</h1>

      <section
        role="region"
        aria-roledescription="carousel"
        aria-label="Productos destacados"
        aria-busy={cargando}
        className="relative w-full overflow-hidden bg-negro text-white"
        onMouseEnter={() => setPausado(true)}
        onMouseLeave={() => setPausado(false)}
        onFocusCapture={() => setPausado(true)}
        onBlurCapture={() => setPausado(false)}
      >
        {/* Acento en lima sobre el fondo negro (paleta del proyecto) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(212,255,58,0.18),transparent_55%)]"
        />

        <div className="relative">
          {error ? (
            bloqueError
          ) : slideActual ? (
            <article className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-10 sm:px-8 sm:py-14 md:grid-cols-2 md:items-center md:gap-10 md:px-16">
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-borde-oscuro bg-hueso md:aspect-[4/3]">
                {slideActual.imagen ? (
                  <img
                    src={slideActual.imagen}
                    alt={slideActual.nombre}
                    className="size-full object-cover"
                  />
                ) : (
                  <span className="grid size-full place-items-center text-gris">
                    <FiPackage aria-hidden="true" className="size-12" />
                  </span>
                )}
                <span className="absolute top-3 left-3 rounded-full bg-lima px-3 py-1 text-[0.65rem] font-extrabold uppercase text-negro">
                  Destacados
                </span>
              </div>

              <div className="flex flex-col items-start gap-3">
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-lima">
                  {slideActual.categoria} · {textoStock}
                </p>
                <h2 className="font-titulo text-3xl leading-none uppercase sm:text-4xl md:text-5xl">
                  {slideActual.nombre}
                </h2>
                <p className="text-sm text-gris sm:text-base">{descripcionSlide}</p>
                <p className="font-titulo text-3xl text-lima sm:text-4xl">
                  {precioARS.format(slideActual.precio)}
                </p>
                <p className="text-xs text-gris sm:text-sm">{TEXTO_PAGOS}</p>
                <button
                  type="button"
                  aria-label={`${textoCompra}: ${slideActual.nombre}`}
                  aria-disabled={enCarrito || agotado}
                  disabled={agotado}
                  className="mt-1 flex min-h-11 items-center justify-center gap-1 rounded-md bg-lima px-6 text-sm font-extrabold uppercase text-negro aria-disabled:bg-white/70 aria-disabled:text-negro/60 disabled:cursor-not-allowed disabled:bg-borde-oscuro disabled:text-gris focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  onClick={() => {
                    if (!enCarrito && !agotado) agregarAlCarrito(slideActual._id);
                  }}
                >
                  {!agotado && enCarrito && <FiCheck aria-hidden="true" />}
                  {textoCompra}
                </button>
              </div>
            </article>
          ) : cargando ? (
            <p role="status" className="px-4 py-16 text-center text-gris sm:px-8">
              Cargando destacados…
            </p>
          ) : (
            <p role="status" className="px-4 py-16 text-center text-gris sm:px-8">
              No hay productos para mostrar.
            </p>
          )}
        </div>

        {haySlides && (
          <div className="relative flex flex-wrap items-center justify-center gap-4 border-t border-borde-oscuro bg-negro/80 px-4 py-3">
            <button
              type="button"
              aria-label="Slide anterior"
              className="grid size-11 place-items-center rounded-full border border-lima/60 text-lima transition-colors hover:bg-lima hover:text-negro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              onClick={() => navegar(-1)}
            >
              <FiChevronLeft aria-hidden="true" className="size-5" />
            </button>

            <ul className="flex items-center gap-2">
              {slides.map((slide, i) => (
                <li key={slide._id}>
                  <button
                    type="button"
                    aria-label={`Ir al slide ${i + 1}: ${slide.nombre}`}
                    aria-current={i === indiceSeguro ? 'true' : undefined}
                    className={`h-2.5 rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                      i === indiceSeguro ? 'w-8 bg-lima' : 'w-2.5 bg-white/40 hover:bg-white/70'
                    }`}
                    onClick={() => setIndice(i)}
                  />
                </li>
              ))}
            </ul>

            <button
              type="button"
              aria-label="Slide siguiente"
              className="grid size-11 place-items-center rounded-full border border-lima/60 text-lima transition-colors hover:bg-lima hover:text-negro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              onClick={() => navegar(1)}
            >
              <FiChevronRight aria-hidden="true" className="size-5" />
            </button>

            <span aria-live="polite" className="sr-only">
              Slide {indiceSeguro + 1} de {slides.length}: {slideActual?.nombre}
            </span>
          </div>
        )}
      </section>

      {/* Sección del catálogo sobre fondo oscuro de la paleta (bg-negro);
          el scroll con #destacados lo conserva el id de esta sección. */}
      <section
        id="destacados"
        aria-label="Catálogo de productos"
        className="relative scroll-mt-16 overflow-hidden bg-negro"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(212,255,58,0.12),transparent_55%)]"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-8 sm:py-12">
          <GrillaProductos />
        </div>
      </section>
    </main>
  );
};

export default Inicio;
