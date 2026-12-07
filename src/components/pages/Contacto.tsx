import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { FiMail, FiMapPin, FiMinus, FiPhone, FiPlus } from 'react-icons/fi';
import { canalesContacto } from '../../helpers/contactoTienda';

const iconos = { email: FiMail, telefono: FiPhone, direccion: FiMapPin };

type CamposContacto = { nombre: string; email: string; asunto: string; mensaje: string };

const campos = [
  { nombre: 'nombre', etiqueta: 'Nombre', ejemplo: 'Ana Pérez', maximo: 100 },
  { nombre: 'email', etiqueta: 'Email', ejemplo: 'tu@mail.com', maximo: 254 },
  { nombre: 'asunto', etiqueta: 'Asunto', ejemplo: 'Ej.: Consulta por mi pedido', maximo: 150 },
  { nombre: 'mensaje', etiqueta: 'Mensaje', ejemplo: 'Contanos en qué te ayudamos', maximo: 2000 },
] as const;

const preguntas = [
  ['¿Cuánto tarda el envío?', 'Entre 3 y 7 días hábiles según tu ciudad. Te avisamos por mail cuando sale.'],
  ['¿Cómo pago?', 'Podés consultar las opciones de pago al avanzar con tu compra desde el carrito.'],
  ['¿Puedo cambiar un producto?', 'Escribinos con el número de pedido y el producto que querés cambiar para que podamos indicarte cómo seguir.'],
  ['¿Necesito una cuenta para comprar?', 'Podés explorar el catálogo sin una cuenta. Iniciá sesión para continuar con tu compra.'],
];

const Contacto = () => {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<CamposContacto>();
  const [estadoEnvio, setEstadoEnvio] = useState<'enviado' | 'error' | null>(null);
  const [preguntaAbierta, setPreguntaAbierta] = useState<number | null>(0);

  const enviarMensaje = async ({ nombre, email, asunto, mensaje }: CamposContacto) => {
    setEstadoEnvio(null);
    try {
      const respuesta = await fetch('/contacto-formulario.html', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          'form-name': 'contacto',
          nombre: nombre.trim(),
          email: email.trim(),
          asunto: asunto.trim(),
          mensaje: mensaje.trim(),
        }),
      });
      if (!respuesta.ok) throw new Error('No se pudo enviar el mensaje.');
      reset();
      setEstadoEnvio('enviado');
    } catch {
      setEstadoEnvio('error');
    }
  };

  return (
    <main className="bg-hueso text-negro">
      <header className="bg-negro text-blanco">
        <div className="mx-auto max-w-360 px-5 pb-10 pt-8 sm:px-8 lg:px-16 lg:pb-12">
          <nav aria-label="Ubicación" className="flex items-center gap-2 text-sm">
            <Link to="/" className="text-zinc-400 hover:text-blanco">Inicio</Link>
            <span aria-hidden="true" className="text-zinc-400">/</span>
            <span aria-current="page" className="text-lima">Contacto</span>
          </nav>
          <h1 className="mt-6 font-titulo text-6xl uppercase leading-none sm:text-7xl lg:text-8xl">Hablemos</h1>
          <p className="mt-5 text-zinc-400 sm:text-lg">
            ¿Dudas con un pedido o un producto? Escribinos y te respondemos en el día.
          </p>
        </div>
      </header>
      <div className="mx-auto grid max-w-360 items-start gap-10 px-5 py-10 sm:px-8 lg:grid-cols-2 lg:px-16 lg:pb-24 lg:pt-14">
        <section aria-labelledby="escribinos" className="min-w-0 rounded-[1.75rem] bg-blanco p-5 sm:p-8">
          <h2 id="escribinos" className="mb-3 font-titulo text-4xl uppercase lg:text-[2.75rem]">Escribinos</h2>
          <form noValidate aria-busy={isSubmitting} onSubmit={handleSubmit(enviarMensaje, () => setEstadoEnvio(null))} className="grid gap-x-3.5 gap-y-4 sm:grid-cols-2">
            {campos.map(({ nombre, etiqueta, ejemplo, maximo }) => {
              const error = errors[nombre];
              const id = `contacto-${nombre}`;
              const atributos = {
                id,
                placeholder: ejemplo,
                maxLength: maximo,
                required: true,
                readOnly: isSubmitting,
                'aria-invalid': Boolean(error),
                'aria-describedby': error ? `${id}-error` : undefined,
                className: 'mt-1 block w-full rounded-xl border border-stone-300 px-3.5 py-3 text-negro placeholder:text-zinc-500 focus-visible:outline-2 focus-visible:outline-negro',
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
                    <textarea {...atributos} rows={4} />
                  ) : (
                    <input {...atributos} type={nombre === 'email' ? 'email' : 'text'}
                      autoComplete={nombre === 'email' ? 'email' : nombre === 'nombre' ? 'name' : undefined} />
                  )}
                  {error && <p id={`${id}-error`} role="alert" className="mt-1 text-sm text-red-800">{error.message}</p>}
                </div>
              );
            })}
            <button type="submit" disabled={isSubmitting} className="min-h-12 justify-self-start rounded-full bg-negro px-7 py-2 text-sm font-extrabold uppercase text-lima hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-negro disabled:opacity-60 sm:col-span-2">
              {isSubmitting ? 'Enviando…' : 'Enviar mensaje'}
            </button>
            {estadoEnvio === 'enviado' && <p role="status" className="text-sm font-semibold text-green-800 sm:col-span-2">Recibimos tu mensaje.</p>}
            {estadoEnvio === 'error' && <p role="alert" className="text-sm text-red-800 sm:col-span-2">No pudimos enviar tu mensaje. Volvé a intentar o escribinos al correo que aparece abajo.</p>}
          </form>
          <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-2 border-t border-stone-200 pt-4 text-sm text-zinc-600">
            {canalesContacto.map(({ id, titulo, valor, enlace }) => {
              if (id === 'whatsapp' || !enlace) return null;
              const Icono = iconos[id];
              return (
                <li key={id} className="min-w-0">
                  <a href={enlace} aria-label={`${titulo}: ${valor}`} className="inline-flex items-center gap-1 break-all hover:text-negro hover:underline">
                    <Icono className="shrink-0" aria-hidden="true" /> {valor}
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
        <section aria-labelledby="preguntas-frecuentes" className="min-w-0">
          <p className="text-sm font-bold uppercase tracking-[0.12em] text-zinc-500">Ayuda</p>
          <h2 id="preguntas-frecuentes" className="mb-4 mt-2 font-texto! text-4xl font-extrabold uppercase leading-tight xl:text-[3.5rem]">
            Preguntas frecuentes
          </h2>
          <div className="border-t border-stone-300">
            {preguntas.map(([pregunta, respuesta], indice) => (
              <div key={pregunta} className="border-b border-stone-300">
                <div>
                  <button type="button" aria-expanded={preguntaAbierta === indice} aria-controls={`respuesta-contacto-${indice}`} onClick={() => setPreguntaAbierta((actual) => actual === indice ? null : indice)} className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left font-extrabold focus-visible:outline-2 focus-visible:outline-negro sm:text-lg">
                    {pregunta}
                    <span className="grid size-[2.125rem] shrink-0 place-items-center rounded-full bg-negro text-lima" aria-hidden="true">
                      {preguntaAbierta === indice ? <FiMinus /> : <FiPlus />}
                    </span>
                  </button>
                </div>
                <p id={`respuesta-contacto-${indice}`} hidden={preguntaAbierta !== indice} className="pb-5 leading-relaxed text-zinc-700">{respuesta}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
};

export default Contacto;
