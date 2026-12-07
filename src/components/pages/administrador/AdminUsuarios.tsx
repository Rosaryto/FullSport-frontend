import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import {
  cambiarEstadoUsuario,
  crearAdministrador,
  listarUsuarios,
} from '../../../helpers/queriesUsuarios';
import type { AdminFormulario, Usuario } from '../../../interfaces/Usuario';

const estiloInput =
  'w-full rounded-xl border border-gris/50 bg-white px-4 py-3 outline-none placeholder:text-gris focus:border-negro';
const estiloError = 'mt-1 text-sm font-semibold text-coral';

// F02 · Administrador · Rosario
// Los usuarios no se borran: se suspenden. Al administrador no se lo puede suspender.
const AdminUsuarios = () => {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [cargando, setCargando] = useState(true);
  const [hayError, setHayError] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AdminFormulario>();

  const obtenerUsuarios = async () => {
    setCargando(true);
    const respuesta = await listarUsuarios();
    if (respuesta && respuesta.status === 200) {
      const datos: Usuario[] = await respuesta.json();
      setUsuarios(datos);
      setHayError(false);
    } else {
      setHayError(true);
    }
    setCargando(false);
  };

  const cambiarEstado = async (usuario: Usuario) => {
    const accion = !usuario.activo ? 'reactivar' : 'suspender';
    const resultado = await Swal.fire({
      title: `¿${!usuario.activo ? 'Reactivar' : 'Suspender'} usuario?`,
      text: !usuario.activo
        ? `${usuario.nombre} ${usuario.apellido} va a poder volver a entrar y comprar.`
        : `${usuario.nombre} ${usuario.apellido} no va a poder entrar hasta que lo reactives.`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: `Sí, ${accion}`,
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#0B0B0C',
      cancelButtonColor: '#A1A1A6',
    });
    if (!resultado.isConfirmed) return;

    const respuesta = await cambiarEstadoUsuario(usuario._id, !usuario.activo);
    if (respuesta && respuesta.status === 200) {
      obtenerUsuarios();
    } else {
      Swal.fire({
        title: `No se pudo ${accion}`,
        text: 'Intentá de nuevo en unos minutos.',
        icon: 'error',
        confirmButtonColor: '#0B0B0C',
      });
    }
  };

  const guardarAdmin = async (admin: AdminFormulario) => {
    const respuesta = await crearAdministrador(admin);
    if (respuesta && respuesta.status === 201) {
      Swal.fire({
        title: 'Administrador creado',
        text: `${admin.nombre} ${admin.apellido} ya puede entrar como administrador.`,
        icon: 'success',
        confirmButtonColor: '#0B0B0C',
      });
      reset();
      obtenerUsuarios();
    } else {
      // Si el back explica el motivo (por ejemplo, email ya registrado), lo mostramos
      const datos = respuesta ? await respuesta.json().catch(() => null) : null;
      Swal.fire({
        title: 'No se pudo crear',
        text: datos?.mensaje || 'Intentá de nuevo en unos minutos.',
        icon: 'error',
        confirmButtonColor: '#0B0B0C',
      });
    }
  };

  useEffect(() => {
    obtenerUsuarios();
  }, []);

  return (
    <section>
      <p className="text-xs font-semibold uppercase tracking-widest text-gris">Panel</p>
      <h1 className="font-titulo text-5xl uppercase md:text-7xl">Usuarios</h1>

      <form
        onSubmit={handleSubmit(guardarAdmin)}
        noValidate
        className="mt-8 rounded-3xl border-2 border-negro bg-white p-5 text-negro md:p-7"
      >
        <h2 className="font-titulo text-3xl uppercase">Nuevo administrador</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="nombreAdmin" className="mb-2 block font-semibold">
              Nombre
            </label>
            <input
              id="nombreAdmin"
              type="text"
              placeholder="Ej.: Ana"
              className={estiloInput}
              {...register('nombre', {
                required: 'El nombre es obligatorio',
                minLength: { value: 3, message: 'Mínimo 3 caracteres' },
                maxLength: { value: 60, message: 'Máximo 60 caracteres' },
              })}
            />
            <p className={estiloError}>{errors.nombre?.message}</p>
          </div>
          <div>
            <label htmlFor="apellidoAdmin" className="mb-2 block font-semibold">
              Apellido
            </label>
            <input
              id="apellidoAdmin"
              type="text"
              placeholder="Ej.: López"
              className={estiloInput}
              {...register('apellido', {
                required: 'El apellido es obligatorio',
                minLength: { value: 2, message: 'Mínimo 2 caracteres' },
                maxLength: { value: 60, message: 'Máximo 60 caracteres' },
              })}
            />
            <p className={estiloError}>{errors.apellido?.message}</p>
          </div>
          <div>
            <label htmlFor="emailAdmin" className="mb-2 block font-semibold">
              Email
            </label>
            <input
              id="emailAdmin"
              type="email"
              placeholder="nombre@correo.com"
              className={estiloInput}
              {...register('email', {
                required: 'El email es obligatorio',
                minLength: { value: 6, message: 'Mínimo 6 caracteres' },
                maxLength: { value: 100, message: 'Máximo 100 caracteres' },
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Escribí un email válido',
                },
              })}
            />
            <p className={estiloError}>{errors.email?.message}</p>
          </div>
          <div>
            <label htmlFor="passwordAdmin" className="mb-2 block font-semibold">
              Contraseña
            </label>
            <input
              id="passwordAdmin"
              type="password"
              placeholder="Mínimo 8 caracteres"
              className={estiloInput}
              {...register('password', {
                required: 'La contraseña es obligatoria',
                minLength: { value: 8, message: 'Mínimo 8 caracteres' },
                maxLength: { value: 30, message: 'Máximo 30 caracteres' },
                // Lo mismo que pide el registro: mayúscula, minúscula, número y carácter especial
                validate: {
                  mayuscula: (valor) => /[A-Z]/.test(valor) || 'Falta una mayúscula',
                  minuscula: (valor) => /[a-z]/.test(valor) || 'Falta una minúscula',
                  numero: (valor) => /[0-9]/.test(valor) || 'Falta un número',
                  especial: (valor) =>
                    /[^A-Za-z0-9\s]/.test(valor) || 'Falta un carácter especial (por ejemplo ! o #)',
                },
              })}
            />
            <p className={estiloError}>{errors.password?.message}</p>
          </div>
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-4 w-full rounded-full bg-lima px-8 py-3 font-bold uppercase disabled:opacity-60 md:w-auto"
        >
          {isSubmitting ? 'Creando...' : 'Crear administrador'}
        </button>
      </form>

      <div className="mt-8 rounded-3xl bg-white p-5 text-negro">
        <div className="hidden grid-cols-[2fr_2fr_1fr_1fr_auto] gap-3 border-b border-hueso pb-3 text-xs font-semibold uppercase tracking-widest text-gris md:grid">
          <span>Nombre</span>
          <span>Email</span>
          <span>Rol</span>
          <span>Estado</span>
          <span className="w-28 text-right">Acción</span>
        </div>

        {cargando && <p className="py-10 text-center text-gris">Cargando usuarios...</p>}

        {!cargando && hayError && (
          <p className="py-10 text-center font-semibold text-coral">
            No se pudo conectar con el servidor. Probá de nuevo en unos minutos.
          </p>
        )}

        {!cargando &&
          !hayError &&
          usuarios.map((usuario) => (
            <div
              key={usuario._id}
              className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 border-b border-hueso py-4 md:grid-cols-[2fr_2fr_1fr_1fr_auto]"
            >
              <p className="font-semibold">
                {usuario.nombre} {usuario.apellido}
              </p>
              <p className="col-start-1 break-all text-sm text-gris md:col-start-auto md:text-base">
                {usuario.email}
              </p>
              <p className="col-start-1 flex gap-2 md:contents">
                <span
                  className={`w-fit rounded-full px-3 py-1 text-xs font-bold uppercase ${
                    usuario.rol === 'admin' ? 'bg-lima' : 'bg-hueso'
                  }`}
                >
                  {usuario.rol === 'admin' ? 'Admin' : 'Cliente'}
                </span>
                <span
                  className={`text-sm font-semibold ${
                    !usuario.activo ? 'text-coral' : 'text-green-700'
                  }`}
                >
                  {!usuario.activo ? 'Suspendido' : 'Activo'}
                </span>
              </p>
              <div className="col-start-2 row-span-3 row-start-1 flex w-28 justify-end md:col-start-auto md:row-span-1 md:row-start-auto">
                {usuario.rol === 'admin' ? (
                  <span className="text-sm text-gris">—</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => cambiarEstado(usuario)}
                    className={`rounded-full px-4 py-2 text-sm font-semibold ${
                      !usuario.activo
                        ? 'bg-negro text-lima'
                        : 'bg-coral/10 text-coral hover:bg-coral hover:text-white'
                    }`}
                  >
                    {!usuario.activo ? 'Reactivar' : 'Suspender'}
                  </button>
                )}
              </div>
            </div>
          ))}
      </div>
    </section>
  );
};

export default AdminUsuarios;
