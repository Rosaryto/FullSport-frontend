import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import { FaImage, FaXmark } from 'react-icons/fa6';
import {
  crearProducto,
  editarProducto,
  listarCategorias,
  obtenerProducto,
} from '../../helpers/queries';
import type { Producto, ProductoFormulario } from '../../interfaces/Producto';
import type { Categoria } from '../../interfaces/Categoria';

const TAMANO_MAXIMO = 2 * 1024 * 1024; // 2 MB
const FORMATOS_PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp'];

const estiloInput =
  'w-full rounded-xl border border-gris/50 bg-white px-4 py-3 outline-none focus:border-negro';
const estiloError = 'mt-1 text-sm font-semibold text-coral';

// F02 · Administrador · Rosario
// Sirve para crear (/administrador/crear) y para editar (/administrador/editar/:id)
const FormularioProducto = () => {
  const { id } = useParams();
  const navegacion = useNavigate();
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [imagenActual, setImagenActual] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProductoFormulario>();

  const imagenElegida = watch('imagen');
  const [vistaPrevia, setVistaPrevia] = useState('');

  // Vista previa: si eligió un archivo mostramos ese; si no, la imagen que ya tenía el producto
  useEffect(() => {
    if (imagenElegida && imagenElegida.length > 0) {
      const direccion = URL.createObjectURL(imagenElegida[0]);
      setVistaPrevia(direccion);
      return () => URL.revokeObjectURL(direccion);
    }
    setVistaPrevia(imagenActual);
  }, [imagenElegida, imagenActual]);

  // Primero las categorías (para que el select tenga opciones) y después el producto a editar
  const cargarDatos = async () => {
    await obtenerCategorias();
    if (id) {
      await cargarProducto(id);
    }
  };

  const obtenerCategorias = async () => {
    const respuesta = await listarCategorias();
    if (respuesta && respuesta.status === 200) {
      const datos: Categoria[] = await respuesta.json();
      setCategorias(datos);
    }
  };

  // Al editar, completamos el formulario con los datos que trae el backend
  const cargarProducto = async (idProducto: string) => {
    const respuesta = await obtenerProducto(idProducto);
    if (respuesta && respuesta.status === 200) {
      const producto: Producto = await respuesta.json();
      setValue('nombre', producto.nombre);
      setValue('descripcion', producto.descripcion);
      setValue('categoria', producto.categoria);
      setValue('precio', producto.precio);
      setValue('stock', producto.stock);
      setValue('destacado', producto.destacado);
      setImagenActual(producto.imagen);
    } else {
      Swal.fire({
        title: 'No encontramos el producto',
        text: 'Volvé a la lista e intentá de nuevo.',
        icon: 'error',
        confirmButtonColor: '#0B0B0C',
      });
      navegacion('/administrador');
    }
  };

  const guardar = async (producto: ProductoFormulario) => {
    // La imagen es un archivo, así que todo viaja como form data
    const datos = new FormData();
    datos.append('nombre', producto.nombre);
    datos.append('descripcion', producto.descripcion);
    datos.append('categoria', producto.categoria);
    datos.append('precio', String(producto.precio));
    datos.append('stock', String(producto.stock));
    datos.append('destacado', String(producto.destacado));
    if (producto.imagen.length > 0) {
      datos.append('imagen', producto.imagen[0]);
    }

    const respuesta = id ? await editarProducto(id, datos) : await crearProducto(datos);

    if (respuesta && (respuesta.status === 200 || respuesta.status === 201)) {
      Swal.fire({
        title: id ? 'Producto editado' : 'Producto creado',
        text: `"${producto.nombre}" se guardó correctamente.`,
        icon: 'success',
        confirmButtonColor: '#0B0B0C',
      });
      navegacion('/administrador');
    } else {
      Swal.fire({
        title: 'No se pudo guardar',
        text: 'Revisá los datos e intentá de nuevo en unos minutos.',
        icon: 'error',
        confirmButtonColor: '#0B0B0C',
      });
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  return (
    <section>
      <p className="text-xs font-semibold uppercase tracking-widest text-gris">Panel</p>
      <h1 className="font-titulo text-5xl uppercase md:text-7xl">Productos</h1>

      <form
        onSubmit={handleSubmit(guardar)}
        noValidate
        className="mt-8 rounded-3xl border-2 border-negro bg-white p-5 md:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-titulo text-3xl uppercase md:text-4xl">
            {id ? 'Editar producto' : 'Nuevo producto'}
          </h2>
          <Link
            to="/administrador"
            aria-label="Cerrar y volver a la lista"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gris/50 hover:border-negro"
          >
            <FaXmark />
          </Link>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_2fr]">
          {/* Imagen: se puede hacer clic o arrastrar el archivo encima */}
          <div>
            <label className="relative flex min-h-32 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-gris/60 bg-hueso p-5 text-center lg:h-full">
              {vistaPrevia ? (
                <img
                  src={vistaPrevia}
                  alt="Vista previa de la imagen del producto"
                  className="h-28 w-28 rounded-xl object-cover lg:h-40 lg:w-40"
                />
              ) : (
                <FaImage className="hidden text-2xl lg:block" />
              )}
              <span className="font-semibold">
                {imagenElegida && imagenElegida.length > 0
                  ? imagenElegida[0].name
                  : 'Arrastrá la imagen o hacé clic'}
              </span>
              <span className="text-sm text-gris">JPG, PNG o WEBP · máximo 2 MB</span>
              <input
                type="file"
                accept="image/jpeg, image/png, image/webp"
                className="absolute inset-0 cursor-pointer opacity-0"
                {...register('imagen', {
                  validate: {
                    obligatoria: (archivos) =>
                      Boolean(id) || archivos.length > 0 || 'La imagen es obligatoria',
                    formato: (archivos) =>
                      archivos.length === 0 ||
                      FORMATOS_PERMITIDOS.includes(archivos[0].type) ||
                      'La imagen tiene que ser JPG, PNG o WEBP',
                    tamano: (archivos) =>
                      archivos.length === 0 ||
                      archivos[0].size <= TAMANO_MAXIMO ||
                      'La imagen supera los 2 MB',
                  },
                })}
              />
            </label>
            <p className={estiloError}>{errors.imagen?.message}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-[2fr_1fr_1fr]">
            <div className="md:col-span-3">
              <label htmlFor="nombre" className="mb-2 block font-semibold">
                Nombre
              </label>
              <input
                id="nombre"
                type="text"
                placeholder="Ej.: Mancuernas 5 kg (par)"
                className={estiloInput}
                {...register('nombre', {
                  required: 'El nombre es obligatorio',
                  minLength: { value: 3, message: 'Mínimo 3 caracteres' },
                  maxLength: { value: 60, message: 'Máximo 60 caracteres' },
                })}
              />
              <p className={estiloError}>{errors.nombre?.message}</p>
            </div>

            <div className="md:col-span-3">
              <label htmlFor="descripcion" className="mb-2 block font-semibold">
                Descripción
              </label>
              <textarea
                id="descripcion"
                rows={3}
                placeholder="Material, medidas, uso..."
                className={estiloInput}
                {...register('descripcion', {
                  required: 'La descripción es obligatoria',
                  minLength: { value: 10, message: 'Mínimo 10 caracteres' },
                  maxLength: { value: 500, message: 'Máximo 500 caracteres' },
                })}
              ></textarea>
              <p className={estiloError}>{errors.descripcion?.message}</p>
            </div>

            <div>
              <label htmlFor="categoria" className="mb-2 block font-semibold">
                Categoría
              </label>
              <select
                id="categoria"
                className={estiloInput}
                {...register('categoria', { required: 'Elegí una categoría' })}
              >
                <option value="">Elegí una categoría</option>
                {categorias.map((categoria) => (
                  <option key={categoria._id} value={categoria.nombre}>
                    {categoria.nombre}
                  </option>
                ))}
              </select>
              <p className={estiloError}>{errors.categoria?.message}</p>
            </div>

            <div>
              <label htmlFor="precio" className="mb-2 block font-semibold">
                Precio
              </label>
              <input
                id="precio"
                type="number"
                placeholder="$ 0"
                className={estiloInput}
                {...register('precio', {
                  required: 'El precio es obligatorio',
                  min: { value: 1, message: 'Mínimo $ 1' },
                  max: { value: 10000000, message: 'Máximo $ 10.000.000' },
                })}
              />
              <p className={estiloError}>{errors.precio?.message}</p>
            </div>

            <div>
              <label htmlFor="stock" className="mb-2 block font-semibold">
                Stock
              </label>
              <input
                id="stock"
                type="number"
                placeholder="0"
                className={estiloInput}
                {...register('stock', {
                  required: 'El stock es obligatorio',
                  min: { value: 0, message: 'No puede ser negativo' },
                  max: { value: 9999, message: 'Máximo 9999 unidades' },
                  pattern: { value: /^\d+$/, message: 'Tiene que ser un número entero' },
                })}
              />
              <p className={estiloError}>{errors.stock?.message}</p>
            </div>

            <label className="flex items-center gap-3 font-semibold md:col-span-1">
              <input type="checkbox" className="h-5 w-5 accent-negro" {...register('destacado')} />
              Mostrar en destacados
            </label>

            <div className="flex gap-3 md:col-span-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 rounded-full bg-lima px-6 py-4 font-bold uppercase disabled:opacity-60"
              >
                {isSubmitting ? 'Guardando...' : 'Guardar'}
              </button>
              <Link
                to="/administrador"
                className="hidden rounded-full border border-gris/50 px-6 py-4 font-semibold hover:border-negro md:block"
              >
                Cancelar
              </Link>
            </div>
          </div>
        </div>
      </form>
    </section>
  );
};

export default FormularioProducto;
