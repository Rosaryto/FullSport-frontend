

const PASOS: string[] = ['Carrito', 'Envío', 'Pago con Mercado Pago'];

interface PortadaProps {
  cantidadProductos: number;
  pasosCompletados: boolean[];
}

export default function Portada({ cantidadProductos, pasosCompletados }: PortadaProps) {
  return (
    <section className="bg-negro pb-7.5 pt-5 text-blanco md:pb-10 md:pt-6.5">
      <div className="mx-auto w-full max-w-7xl px-4 md:px-6 lg:px-16">
      
        <nav aria-label="breadcrumb">
          <ol className="mb-4.5 flex gap-1.5 text-sm text-gris">
            <li><a className="text-zinc-400 hover:text-blanco" href="/" data-discover="true">Inicio</a></li>
            <li aria-hidden="true">/</li>
            <li className="text-lima" aria-current="page">Carrito</li>
          </ol>
        </nav>

        <h1 className="mb-5.5 flex flex-wrap items-baseline gap-x-4 font-titulo text-[clamp(3rem,9vw,4.6rem)] font-normal uppercase leading-[0.95] text-hueso">
          Tu carrito
          <span className="text-[clamp(1.1rem,3vw,1.6rem)] text-lima">
            {cantidadProductos} {cantidadProductos === 1 ? 'producto' : 'productos'}
          </span>
        </h1>

        <ol className=" flex flex-wrap gap-2">
          {PASOS.map((paso, i) => {
            const completado = pasosCompletados[i] ?? false;
            return (
              <li
                key={paso}
                aria-label={`${paso}: ${completado ? 'completado' : 'pendiente'}`}
                className={`rounded-full border px-2.75 py-1.25 text-[0.66rem] font-semibold ${
                  completado
                    ? 'border-lima bg-lima text-negro'
                    : 'border-[#3a3a3d] text-[#d4d4d6]'
                }`}
              >
                {i + 1} · {paso}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}