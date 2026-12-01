import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { FiArrowRight, FiMail, FiMapPin, FiMessageCircle, FiPhone } from 'react-icons/fi';
import { canalesContacto } from '../../helpers/contactoTienda';

const iconos = { email: FiMail, telefono: FiPhone, direccion: FiMapPin, whatsapp: FiMessageCircle };

type CamposContacto = { nombre: string; email: string; asunto: string; mensaje: string };

const campos = [
  { nombre: 'nombre', etiqueta: 'Nombre', maximo: 100 },
  { nombre: 'email', etiqueta: 'Email', maximo: 254 },
  { nombre: 'asunto', etiqueta: 'Asunto', maximo: 150 },
  { nombre: 'mensaje', etiqueta: 'Mensaje', maximo: 2000 },
] as const;

const Contacto = () => {
  const { register, handleSubmit, formState: { errors } } = useForm<CamposContacto>();

  const abrirCorreo = ({ nombre, email, asunto, mensaje }: CamposContacto) => {
    const cuerpo = `Nombre: ${nombre.trim()}\r\nEmail: ${email.trim()}\r\n\r\n${mensaje.trim()}`;
    window.location.assign(`${canalesContacto[0].enlace}?subject=${encodeURIComponent(asunto.trim())}&body=${encodeURIComponent(cuerpo)}`);
  };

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
        <section className="mb-8 rounded-2xl border border-zinc-200 bg-blanco p-5 shadow-sm sm:p-8">
          <h2 className="mb-5 font-titulo text-3xl uppercase">Escribinos</h2>
          <form noValidate onSubmit={handleSubmit(abrirCorreo)} className="grid gap-4 sm:grid-cols-2">
            {campos.map(({ nombre, etiqueta, maximo }) => {
              const error = errors[nombre];
              const id = `contacto-${nombre}`;
              const atributos = {
                id,
                maxLength: maximo,
                required: true,
                'aria-invalid': Boolean(error),
                'aria-describedby': error ? `${id}-error` : undefined,
                className: 'mt-1 w-full rounded-xl border border-zinc-400 px-3 py-2 text-negro focus-visible:outline-2 focus-visible:outline-negro',
                ...register(nombre, {
                  validate: (valor) => {
                    const texto = valor.trim();
                    if (!texto) return 'Completá este campo.';
                    if (texto.length > maximo) return `Usá hasta ${maximo} caracteres.`;
                    if (nombre === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(texto)) {
                      return 'Ingresá un correo electrónico válido.';
                    }
                    return true;
                  },
                }),
              };

              return (
                <div key={nombre} className={nombre === 'asunto' || nombre === 'mensaje' ? 'sm:col-span-2' : undefined}>
                  <label htmlFor={id} className="block text-sm font-bold">{etiqueta}</label>
                  {nombre === 'mensaje' ? (
                    <textarea {...atributos} rows={5} />
                  ) : (
                    <input {...atributos} type={nombre === 'email' ? 'email' : 'text'}
                      autoComplete={nombre === 'email' ? 'email' : nombre === 'nombre' ? 'name' : undefined} />
                  )}
                  {error && <p id={`${id}-error`} role="alert" className="mt-1 text-sm text-red-800">{error.message}</p>}
                </div>
              );
            })}
            <button type="submit" className="min-h-11 justify-self-start rounded-full bg-lima px-5 py-2 text-sm font-bold text-negro hover:bg-negro hover:text-blanco focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-negro">
              Abrir correo
            </button>
          </form>
        </section>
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
