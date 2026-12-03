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
  subirImagen,
} from '../../helpers/queries';
import type { ProductoBackend, ProductoFormulario } from '../../interfaces/Producto';
import type { Categoria } from '../../interfaces/Categoria';

const estiloInput =
  'w-full rounded-xl border border-gris/50 bg-white px-4 py-3 outline-none placeholder:text-gris focus:border-negro';
const estiloError = 'mt-1 text-sm font-semibold text-coral';

// F02 · Administrador · Rosario
// Sirve para crear (/administrador/crear) y para editar (/administrador/editar/:id)
const FormularioProducto = () => {
  const { id } = useParams();
  const navegacion = useNavigate();
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [subiendoFoto, setSubiendoFoto] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProductoFormulario>();

  // Vista previa: mostramos la imagen del link que se va escribiendo
  const vistaPrevia = watch('imagen');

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
      // La categoría llega con su _id y su nombre; el select usa el _id
      const producto: ProductoBackend = await respuesta.json();
      setValue('nombre', producto.nombre);
      setValue('descripcion', producto.descripcion);
      setValue('categoria', producto.categoria ? producto.categoria._id : '');
      setValue('precio', producto.precio);
      setValue('stock', producto.stock);
      setValue('destacado', producto.destacado);
      setValue('imagen', producto.imagen);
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

  // Al elegir una foto, el backend la sube a Cloudinary y completamos el link solo
  const elegirFoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;

    setSubiendoFoto(true);
    const respuesta = await subirImagen(archivo);
    if (respuesta && respuesta.status === 201) {
      const datos: { url: string } = await respuesta.json();
      setValue('imagen', datos.url, { shouldValidate: true });
    } else {
      const datos = respuesta ? await respuesta.json() : null;
      Swal.fire({
        title: 'No se pudo subir la foto',
        text: datos?.mensaje || 'Intentá de nuevo en unos minutos.',
        icon: 'error',
        confirmButtonColor: '#0B0B0C',
      });
    }
    setSubiendoFoto(false);
    e.target.value = '';
  };

  const guardar = async (producto: ProductoFormulario) => {
    // Todo viaja como JSON
    const respuesta = id ? await editarProducto(id, producto) : await crearProducto(producto);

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
        className="mt-8 rounded-3xl border-2 border-negro bg-white p-5 text-negro md:p-7"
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
          {/* Imagen: se pega el link y se ve la vista previa */}
          <div>
            <div className="flex min-h-32 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-gris/60 bg-hueso p-5 text-center lg:h-full">
              {vistaPrevia ? (
                <img
                  src={vistaPrevia}
                  alt="Vista previa de la imagen del producto"
                  className="h-28 w-28 rounded-xl object-cover lg:h-40 lg:w-40"
                />
              ) : (
                <FaImage className="hidden text-2xl lg:block" />
              )}
              <label
                htmlFor="archivoImagen"
                className="cursor-pointer rounded-full bg-negro px-5 py-2 text-sm font-bold uppercase text-lima"
              >
                {subiendoFoto ? 'Subiendo foto...' : 'Elegir foto'}
              </label>
              <input
                id="archivoImagen"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                disabled={subiendoFoto}
                onChange={elegirFoto}
              />
              <p className="text-xs text-gris">JPG, PNG o WEBP, hasta 2 MB</p>
              <label htmlFor="imagen" className="font-semibold">
                O pegá el link de la imagen
              </label>
              <input
                id="imagen"
                type="url"
                placeholder="https://ejemplo.com/imagen.jpg"
                className={estiloInput}
                {...register('imagen', {
                  required: 'La imagen es obligatoria',
                  validate: (valor) =>
                    (/^https?:\/\//i.test(valor) && URL.canParse(valor)) ||
                    'Ingresá una URL de imagen HTTP o HTTPS válida',
                })}
              />
            </div>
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
                  <option key={categoria._id} value={categoria._id}>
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
                  valueAsNumber: true,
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
                  valueAsNumber: true,
                  required: 'El stock es obligatorio',
                  min: { value: 0, message: 'No puede ser negativo' },
                  max: { value: 9999, message: 'Máximo 9999 unidades' },
                  validate: (valor) => Number.isInteger(valor) || 'Tiene que ser un número entero',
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
                disabled={isSubmitting || subiendoFoto}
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
