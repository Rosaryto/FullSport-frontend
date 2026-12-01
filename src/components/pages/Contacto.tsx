import { Link } from 'react-router';
import { FiArrowRight, FiMail, FiMapPin, FiMessageCircle, FiPhone } from 'react-icons/fi';
import { canalesContacto } from '../../helpers/contactoTienda';

const iconos = { email: FiMail, telefono: FiPhone, direccion: FiMapPin, whatsapp: FiMessageCircle };

const Contacto = () => {
  const canales = canalesContacto.filter(({ enlace }) => enlace);

  return (
    <main className="bg-hueso text-negro">
      <header className="border-b-4 border-lima bg-negro text-blanco">
        <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
          <h1 className="font-titulo text-4xl uppercase sm:text-6xl">Contacto</h1>
          <p className="mt-3 max-w-xl text-zinc-300">
            Si tu consulta es sobre una compra, tené a mano el número de pedido.
          </p>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 md:py-12">
        <ul className="grid gap-4 sm:grid-cols-2">
          {canales.map(({ id, titulo, valor, enlace }) => {
            const Icono = iconos[id];
            return (
              <li key={id}>
                <a href={enlace} className="flex h-full items-center gap-4 rounded-2xl border border-zinc-200 bg-blanco p-5 text-negro shadow-sm hover:border-negro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-negro">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-lima text-negro">
                    <Icono className="size-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold">{titulo}</span>
                    <span className="mt-1 block break-words text-zinc-700">{valor}</span>
                  </span>
                  <FiArrowRight className="size-5 shrink-0" aria-hidden="true" />
                </a>
              </li>
            );
          })}
        </ul>
        <Link to="/ayuda" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-negro px-5 py-2 text-sm font-bold text-blanco hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-negro">
          Ir a Ayuda <FiArrowRight aria-hidden="true" />
        </Link>
      </div>
    </main>
  );
};

export default Contacto;
