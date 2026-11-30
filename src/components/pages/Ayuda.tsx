import { Link, useSearchParams } from 'react-router';

const temas = new Map([
  ['envios', {
    titulo: 'Envíos',
    preguntas: [
      ['¿Dónde elijo cómo recibir mi compra?', 'En el carrito, en la sección Datos de envío, podés elegir entre envío a domicilio y retiro en el local.'],
      ['¿Dónde veo el costo de envío?', 'El resumen del carrito muestra el costo de envío junto con el subtotal y el total. Para consultar plazos o disponibilidad en tu zona, escribinos con tu código postal.'],
    ],
  }],
  ['cambios-y-devoluciones', {
    titulo: 'Cambios y devoluciones',
    preguntas: [
      ['¿Cómo consulto por un cambio o una devolución?', 'Contactanos con el número de pedido, el producto y el motivo de la consulta para que podamos indicarte cómo seguir.'],
    ],
  }],
  ['preguntas-frecuentes', {
    titulo: 'Preguntas frecuentes',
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
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-8 sm:px-8">
      <header className="rounded-2xl bg-negro px-6 py-9 text-white sm:px-10">
        <h1 className="font-titulo text-4xl uppercase sm:text-5xl">Ayuda</h1>
      </header>
      <div className="mt-6 grid gap-6 md:grid-cols-[15rem_minmax(0,1fr)]">
        <nav aria-label="Temas de ayuda">
          <ul className="grid gap-2">
            {Array.from(temas, ([clave, { titulo }]) => (
              <li key={clave}>
                <Link
                  to={{ pathname: '/ayuda', search: `?tema=${clave}` }}
                  aria-current={claveActual === clave ? 'page' : undefined}
                  className="flex min-h-11 items-center rounded-lg border border-negro/10 bg-white px-4 py-2 font-semibold hover:border-negro aria-[current=page]:bg-lima"
                >
                  {titulo}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <section className="rounded-xl border border-negro/10 bg-white p-5 sm:p-7" aria-live="polite">
          {tema ? (
            <>
              <h2 className="font-titulo text-2xl uppercase">{tema.titulo}</h2>
              <dl className="mt-4 space-y-4">
                {tema.preguntas.map(([pregunta, respuesta]) => (
                  <div key={pregunta}>
                    <dt className="font-extrabold">{pregunta}</dt>
                    <dd className="mt-1 text-sm leading-relaxed">{respuesta}</dd>
                  </div>
                ))}
              </dl>
            </>
          ) : (
            <p>Elegí un tema para consultar información sobre tu compra.</p>
          )}
          <Link to="/contacto" className="mt-4 inline-flex min-h-11 items-center font-semibold underline">
            Contactar a FullSport
          </Link>
        </section>
      </div>
    </main>
  );
};

export default Ayuda;
