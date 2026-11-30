import { Link } from 'react-router';
import { FiMail, FiMapPin, FiMessageCircle, FiPhone } from 'react-icons/fi';
import { canalesContacto } from '../../helpers/contactoTienda';

const iconos = { email: FiMail, telefono: FiPhone, direccion: FiMapPin, whatsapp: FiMessageCircle };

const Contacto = () => {
  const canales = canalesContacto.filter(({ enlace }) => enlace);

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-8 sm:px-8">
      <header className="rounded-2xl bg-negro px-6 py-9 text-white sm:px-10">
        <h1 className="font-titulo text-4xl uppercase sm:text-5xl">Contacto</h1>
        <p className="mt-3 max-w-xl text-hueso">
          Si tu consulta es sobre una compra, tené a mano el número de pedido.
        </p>
      </header>
      {canales.length > 0 ? (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {canales.map(({ id, titulo, valor, enlace }) => {
            const Icono = iconos[id];
            return (
              <li key={id}>
                <a href={enlace} className="flex h-full items-start gap-4 rounded-xl border border-negro/10 bg-white p-5 hover:border-negro focus-visible:outline-2 focus-visible:outline-negro">
                  <Icono className="size-6 shrink-0" aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="block font-extrabold">{titulo}</span>
                    <span className="block break-words text-sm underline">{valor}</span>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-6 rounded-xl border border-negro/10 bg-white p-5">
          Por el momento no hay canales de contacto publicados.
        </p>
      )}
      <Link to="/ayuda" className="mt-6 inline-flex min-h-11 items-center font-semibold underline">
        Ir a Ayuda
      </Link>
    </main>
  );
};

export default Contacto;
