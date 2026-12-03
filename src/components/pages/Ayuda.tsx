import { Link, useSearchParams } from 'react-router';
import { FiArrowRight, FiHelpCircle, FiRefreshCw, FiTruck } from 'react-icons/fi';

const temas = new Map([
  ['envios', {
    titulo: 'Envíos',
    Icono: FiTruck,
    preguntas: [
      ['¿Dónde elijo cómo recibir mi compra?', 'En el carrito, en la sección Datos de envío, podés elegir entre envío a domicilio y retiro en el local.'],
      ['¿Dónde veo el costo de envío?', 'El resumen del carrito muestra el costo de envío junto con el subtotal y el total. Para consultar plazos o disponibilidad en tu zona, escribinos con tu código postal.'],
    ],
  }],
  ['cambios-y-devoluciones', {
    titulo: 'Cambios y devoluciones',
    Icono: FiRefreshCw,
    preguntas: [
      ['¿Cómo consulto por un cambio o una devolución?', 'Contactanos con el número de pedido, el producto y el motivo de la consulta para que podamos indicarte cómo seguir.'],
    ],
  }],
  ['preguntas-frecuentes', {
    titulo: 'Preguntas frecuentes',
    Icono: FiHelpCircle,
    preguntas: [
      ['¿Dónde reviso los productos de mi compra?', 'En el carrito podés revisar los productos, cambiar las cantidades y ver el total.'],
      ['¿Qué hago si tengo un problema con el pago?', 'Antes de volver a intentar, revisá si figura un cobro en tu medio de pago. Si necesitás ayuda, contactanos con el número de pedido o la referencia del pago.'],
    ],
  }],
]);

const Ayuda = () => {
  const [parametros] = useSearchParams();
  const claveSolicitada = parametros.get('tema') ?? '';
  const claveActual = temas.has(claveSolicitada) ? claveSolicitada : 'preguntas-frecuentes';
  const tema = temas.get(claveActual);

  return (
    <main className="bg-hueso text-negro">
      <header className="border-b-4 border-lima bg-negro text-blanco">
        <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
          <h1 className="font-titulo text-4xl uppercase sm:text-6xl">Ayuda</h1>
          <p className="mt-3 max-w-xl text-zinc-300">Consultá cómo recibir tu compra, pedir un cambio o resolver un problema con el pago.</p>
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl items-start gap-5 px-5 py-8 sm:px-8 md:grid-cols-[16rem_minmax(0,1fr)] md:gap-8 md:py-12">
        <nav aria-label="Temas de ayuda">
          <ul className="grid gap-2">
            {Array.from(temas, ([clave, { titulo, Icono }]) => (
              <li key={clave}>
                <Link
                  to={{ pathname: '/ayuda', search: `?tema=${clave}` }}
                  aria-current={claveActual === clave ? 'page' : undefined}
                  className="flex min-h-12 items-center gap-3 rounded-xl border border-zinc-300 bg-blanco px-4 py-3 text-sm font-bold text-negro hover:border-negro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-negro aria-[current=page]:border-negro aria-[current=page]:bg-lima"
                >
                  <Icono className="size-5 shrink-0" aria-hidden="true" />
                  <span className="flex-1">{titulo}</span>
                  {claveActual === clave && <FiArrowRight className="size-4 shrink-0" aria-hidden="true" />}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <section className="rounded-2xl border border-zinc-200 bg-blanco p-5 text-negro shadow-sm sm:p-8" aria-live="polite">
          {tema ? (
            <>
              <h2 className="font-titulo text-3xl uppercase">{tema.titulo}</h2>
              <dl className="mt-5 divide-y divide-zinc-200">
                {tema.preguntas.map(([pregunta, respuesta]) => (
                  <div key={pregunta} className="py-4 first:pt-0 last:pb-0">
                    <dt className="font-extrabold">{pregunta}</dt>
                    <dd className="mt-2 max-w-prose leading-relaxed text-zinc-700">{respuesta}</dd>
                  </div>
                ))}
              </dl>
            </>
          ) : (
            <p>Elegí un tema para consultar información sobre tu compra.</p>
          )}
          <div className="mt-7 border-t border-zinc-200 pt-5">
            <Link to="/contacto" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-negro px-5 py-2 text-sm font-bold text-blanco hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-negro">
              Contactar a FullSport <FiArrowRight aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Ayuda;
