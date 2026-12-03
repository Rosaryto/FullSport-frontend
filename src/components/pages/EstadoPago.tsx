import { Link, useSearchParams } from 'react-router';
import type { IconType } from 'react-icons';
import { FiArrowLeft, FiCheck, FiClock, FiX } from 'react-icons/fi';
import type { EstadoPago as EstadoPagoTipo } from '../../interfaces/EstadoCompra';
import { estadoDesdeUrl, leerDetalleDesdeUrl } from '../../helpers/estadoPago';
import { useAuth } from '../../context/AuthContext';

interface EstadoPagoProps {
  estado: EstadoPagoTipo;
  onOpenLogin?: () => void;
}

interface ConfiguracionEstado {
  titulo: string;
  subtitulo: string;
  Icono: IconType;
  circulo: string;
  accionPrincipal: { texto: string; destino: string };
  accionSecundaria: { texto: string; destino: string };
}

const CONFIG: Record<EstadoPagoTipo, ConfiguracionEstado> = {
  aprobado: {
    titulo: '¡Pago aprobado!',
    subtitulo: 'Gracias por tu compra. Te enviamos el detalle a tu mail.',
    Icono: FiCheck,
    circulo: 'bg-exito text-blanco',
    
    accionPrincipal: { texto: 'Ver mis productos', destino: '/#productos' },
    accionSecundaria: { texto: 'Seguir comprando', destino: '/' },
  },
  pendiente: {
    titulo: 'Pago pendiente',
    subtitulo: 'Estamos esperando la confirmación de Mercado Pago. Te avisaremos por mail cuando se acredite.',
    Icono: FiClock,
    circulo: 'bg-alerta text-negro',
    accionPrincipal: { texto: 'Volver al inicio', destino: '/' },
    accionSecundaria: { texto: 'Contactanos', destino: '/contacto' },
  },
  rechazado: {
    titulo: 'Pago rechazado',
    subtitulo: 'No pudimos procesar el pago. Podés intentarlo de nuevo con otro medio.',
    Icono: FiX,
    circulo: 'bg-coral text-blanco',
    accionPrincipal: { texto: 'Volver a intentar', destino: '/carrito' },
    accionSecundaria: { texto: 'Contactanos', destino: '/contacto' },
  },
};

const ESTADOS = [
  { id: 'aprobado', texto: 'Aprobado', ruta: '/pago/exito' },
  { id: 'pendiente', texto: 'Pendiente', ruta: '/pago/pendiente' },
  { id: 'rechazado', texto: 'Rechazado', ruta: '/pago/error' },
] as const;

const precioARS = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
});

const clasePill =
  'inline-flex min-h-8 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[0.68rem] font-extrabold uppercase tracking-wider transition';

const EstadoPago = ({ estado, onOpenLogin }: EstadoPagoProps) => {
  const [parametros] = useSearchParams();
  const { isAuthenticated } = useAuth();

  // La ruta define el estado por defecto; si Mercado Pago manda status por
  // query param, ese valor tiene prioridad para reflejar el resultado real.
  const estadoFinal = estadoDesdeUrl(parametros) ?? estado;
  const config = CONFIG[estadoFinal];
  const { Icono } = config;
  const detalle = leerDetalleDesdeUrl(parametros);

  return (
    <main className="min-h-screen bg-hueso text-negro">
      {/* Portada oscura con accesos rápidos, como en el mockup */}
      <section className="bg-negro pb-40 pt-8 text-blanco sm:pb-44">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-2.5 px-4">
          <Link
            to="/carrito"
            className={`${clasePill} border border-lima bg-lima text-negro hover:brightness-105`}
          >
            <FiArrowLeft aria-hidden="true" /> Carrito
          </Link>

          <Link
            to="/"
            className={`${clasePill} border border-lima bg-lima text-negro hover:brightness-105`}
          >
            <FiArrowLeft aria-hidden="true" /> Home
          </Link>

          {isAuthenticated ? (
            <Link
              to="/favoritos"
              className={`${clasePill} border border-lima text-lima hover:bg-lima hover:text-negro`}
            >
              <FiArrowLeft aria-hidden="true" /> Perfil
            </Link>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className={`${clasePill} border border-lima text-lima hover:bg-lima hover:text-negro`}
            >
              <FiArrowLeft aria-hidden="true" /> Perfil
            </button>
          )}
        </div>
      </section>

      {/* Tarjeta de resultado superpuesta a la portada */}
      <div className="mx-auto -mt-36 w-full max-w-2xl px-4 sm:-mt-40">
        <article
          aria-labelledby="estado-pago-titulo"
          className="rounded-[2rem] bg-blanco px-5 py-10 text-center shadow-[0_25px_60px_rgba(11,11,12,0.12)] sm:px-12 sm:py-12"
        >
          <div className={`mx-auto grid size-20 place-items-center rounded-full sm:size-24 ${config.circulo}`}>
            <Icono size={40} strokeWidth={3} aria-hidden="true" />
          </div>

          <h1
            id="estado-pago-titulo"
            className="mt-6 font-titulo text-4xl uppercase leading-none sm:text-6xl"
          >
            {config.titulo}
          </h1>

          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-gris sm:text-base">
            {config.subtitulo}
          </p>

          <dl className="mt-8 rounded-2xl bg-hueso px-5 py-4 text-left text-sm sm:px-7">
            <div className="flex items-center justify-between gap-4 border-b border-negro/10 py-2.5">
              <dt className="text-gris">N° de orden</dt>
              <dd className="max-w-[60%] truncate font-mono text-xs font-bold text-negro sm:text-sm">
                {detalle.numeroOrden}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 border-b border-negro/10 py-2.5">
              <dt className="text-gris">Productos</dt>
              <dd className="font-extrabold">{detalle.cantidadProductos}</dd>
            </div>

            <div className="flex items-center justify-between gap-4 border-b border-negro/10 py-2.5">
              <dt className="text-gris">Envío</dt>
              <dd className="font-extrabold">{detalle.envio}</dd>
            </div>

            <div className="flex items-end justify-between gap-4 pt-3">
              <dt className="text-gris">Total</dt>
              <dd className="font-titulo text-2xl leading-none sm:text-3xl">
                {precioARS.format(detalle.total)}
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to={config.accionPrincipal.destino}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-negro px-6 py-3 text-[0.7rem] font-extrabold uppercase tracking-[0.08em] text-lima transition hover:-translate-y-px hover:brightness-125"
            >
              {config.accionPrincipal.texto}
            </Link>

            <Link
              to={config.accionSecundaria.destino}
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-negro/25 px-6 py-3 text-[0.7rem] font-extrabold uppercase tracking-[0.08em] text-negro transition hover:border-negro hover:bg-hueso"
            >
              {config.accionSecundaria.texto}
            </Link>
          </div>

        </article>

        {/* Selector de estados: solo para revisar las variantes en desarrollo */}
        {import.meta.env.DEV && (
          <nav
            aria-label="Ver estados de pago"
            className="mt-8 flex flex-wrap items-center justify-center gap-2 text-[0.65rem] font-semibold uppercase tracking-wider text-gris"
          >
            <span>Ver estados:</span>
            {ESTADOS.map(({ id, texto, ruta }) => (
              <Link
                key={id}
                to={ruta}
                aria-current={estadoFinal === id ? 'page' : undefined}
                className={`${clasePill} border ${
                  estadoFinal === id
                    ? 'border-negro bg-negro text-blanco'
                    : 'border-negro/20 text-negro hover:border-negro'
                }`}
              >
                {texto}
              </Link>
            ))}
          </nav>
        )}
      </div>


    </main>
  );
};

export default EstadoPago;
