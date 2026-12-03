import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import {
  borrarCategoria,
  crearCategoria,
  editarCategoria,
  listarCategorias,
} from '../../../helpers/queries';
import type { Categoria, CategoriaFormulario } from '../../../interfaces/Categoria';

// F02 · Administrador · Rosario
const AdminCategorias = () => {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [categoriaEditada, setCategoriaEditada] = useState<Categoria | null>(null);
  const [cargando, setCargando] = useState(true);
  const [hayError, setHayError] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CategoriaFormulario>();

  const obtenerCategorias = async () => {
    setCargando(true);
    const respuesta = await listarCategorias();
    if (respuesta && respuesta.status === 200) {
      const datos: Categoria[] = await respuesta.json();
      setCategorias(datos);
      setHayError(false);
    } else {
      setHayError(true);
    }
    setCargando(false);
  };

  const empezarEdicion = (categoria: Categoria) => {
    setCategoriaEditada(categoria);
    setValue('nombre', categoria.nombre);
  };

  const cancelarEdicion = () => {
    setCategoriaEditada(null);
    reset();
  };

  const guardar = async (categoria: CategoriaFormulario) => {
    const respuesta = categoriaEditada
      ? await editarCategoria(categoriaEditada._id, categoria)
      : await crearCategoria(categoria);

    if (respuesta && (respuesta.status === 200 || respuesta.status === 201)) {
      Swal.fire({
        title: categoriaEditada ? 'Categoría editada' : 'Categoría creada',
        text: `"${categoria.nombre}" se guardó correctamente.`,
        icon: 'success',
        confirmButtonColor: '#0B0B0C',
      });
      cancelarEdicion();
      obtenerCategorias();
    } else {
      Swal.fire({
        title: 'No se pudo guardar',
        text: 'Revisá que no exista otra categoría con ese nombre.',
        icon: 'error',
        confirmButtonColor: '#0B0B0C',
      });
    }
  };

  const borrar = async (categoria: Categoria) => {
    const resultado = await Swal.fire({
      title: '¿Borrar categoría?',
      text: `Vas a borrar "${categoria.nombre}". Esta acción no se puede deshacer.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, borrar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#FF5A36',
      cancelButtonColor: '#0B0B0C',
    });
    if (!resultado.isConfirmed) return;

    const respuesta = await borrarCategoria(categoria._id);
    if (respuesta && respuesta.status === 200) {
      Swal.fire({
        title: 'Categoría borrada',
        text: `"${categoria.nombre}" se borró correctamente.`,
        icon: 'success',
        confirmButtonColor: '#0B0B0C',
      });
      obtenerCategorias();
    } else {
      Swal.fire({
        title: 'No se pudo borrar',
        text: 'Puede que todavía tenga productos. Intentá de nuevo en unos minutos.',
        icon: 'error',
        confirmButtonColor: '#0B0B0C',
      });
    }
  };

  useEffect(() => {
    obtenerCategorias();
  }, []);

  return (
    <section>
      <p className="text-xs font-semibold uppercase tracking-widest text-gris">Panel</p>
      <h1 className="font-titulo text-5xl uppercase md:text-7xl">Categorías</h1>

      <form
        onSubmit={handleSubmit(guardar)}
        noValidate
        className="mt-8 rounded-3xl border-2 border-negro bg-white p-5 text-negro md:p-7"
      >
        <h2 className="font-titulo text-3xl uppercase">
          {categoriaEditada ? 'Editar categoría' : 'Nueva categoría'}
        </h2>
        <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-start">
          <div className="flex-1">
            <label htmlFor="nombreCategoria" className="mb-2 block font-semibold">
              Nombre
            </label>
            <input
              id="nombreCategoria"
              type="text"
              placeholder="Ej.: Pesas y mancuernas"
             className="w-full rounded-xl border border-gris/50 bg-white px-4 py-3 text-negro placeholder:text-gris outline-none focus:border-negro"
              {...register('nombre', {
                required: 'El nombre es obligatorio',
                minLength: { value: 3, message: 'Mínimo 3 caracteres' },
                maxLength: { value: 40, message: 'Máximo 40 caracteres' },
              })}
            />
            <p className="mt-1 text-sm font-semibold text-coral">{errors.nombre?.message}</p>
          </div>
          <div className="flex gap-3 md:mt-8">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 rounded-full bg-lima px-8 py-3 font-bold uppercase disabled:opacity-60"
            >
              {isSubmitting ? 'Guardando...' : 'Guardar'}
            </button>
            {categoriaEditada && (
              <button
                type="button"
                onClick={cancelarEdicion}
                className="rounded-full border border-gris/50 px-6 py-3 font-semibold hover:border-negro"
              >
                Cancelar
              </button>
            )}
          </div>
        </div>
      </form>

      <div className="mt-8 rounded-3xl bg-white p-5 text-negro">
        <p className="border-b border-hueso pb-3 text-xs font-semibold uppercase tracking-widest text-gris">
          Categoría
        </p>

        {cargando && <p className="py-10 text-center text-gris">Cargando categorías...</p>}

        {!cargando && hayError && (
          <p className="py-10 text-center font-semibold text-coral">
            No se pudo conectar con el servidor. Probá de nuevo en unos minutos.
          </p>
        )}

        {!cargando && !hayError && categorias.length === 0 && (
          <p className="py-10 text-center text-gris">Todavía no hay categorías.</p>
        )}

        {!cargando &&
          !hayError &&
          categorias.map((categoria) => (
            <div
              key={categoria._id}
              className="flex items-center justify-between gap-3 border-b border-hueso py-4"
            >
              <p className="font-semibold">{categoria.nombre}</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => empezarEdicion(categoria)}
                  className="rounded-full border border-gris/50 px-4 py-2 text-sm font-semibold hover:border-negro"
                >
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() => borrar(categoria)}
                  className="rounded-full bg-coral/10 px-4 py-2 text-sm font-semibold text-coral hover:bg-coral hover:text-white"
                >
                  Borrar
                </button>
              </div>
            </div>
          ))}
      </div>
    </section>
  );
};

export default AdminCategorias;
