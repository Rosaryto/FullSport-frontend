import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import Swal from 'sweetalert2';
import { FaArrowLeft, FaArrowRight, FaMagnifyingGlass, FaPlus } from 'react-icons/fa6';
import {
  borrarProducto,
  editarProducto,
  listarCategorias,
  listarProductos,
} from '../../helpers/queries';
import type { Producto, RespuestaProductos } from '../../interfaces/Producto';
import type { Categoria } from '../../interfaces/Categoria';
import TarjetaResumen from './administrador/TarjetaResumen';
import FilaProducto from './administrador/FilaProducto';

const PRODUCTOS_POR_PAGINA = 10;

// F02 · Administrador · Rosario
const Administrador = () => {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [totalProductos, setTotalProductos] = useState(0);
  const [sinStock, setSinStock] = useState(0);
  const [destacados, setDestacados] = useState(0);
  const [termino, setTermino] = useState('');
  const [categoriaElegida, setCategoriaElegida] = useState('');
  const [cargando, setCargando] = useState(true);
  const [hayError, setHayError] = useState(false);

  const obtenerProductos = async () => {
    setCargando(true);
    const respuesta = await listarProductos(
      pagina,
      PRODUCTOS_POR_PAGINA,
      termino,
      categoriaElegida,
    );
    if (respuesta && respuesta.status === 200) {
      const datos: RespuestaProductos = await respuesta.json();
      // El backend manda la categoría con su _id y su nombre; en la lista mostramos el nombre
      const lista: Producto[] = datos.productos.map((producto) => ({
        ...producto,
        categoria: producto.categoria ? producto.categoria.nombre : 'Sin categoría',
      }));
      setProductos(lista);
      setTotalPaginas(datos.totalPaginas || 1);
      setHayError(false);
    } else {
      setHayError(true);
    }
    setCargando(false);
  };

  // Para las tarjetas de arriba pedimos todos los productos (hasta 100) y los contamos
  const obtenerResumen = async () => {
    const respuesta = await listarProductos(1, 100);
    if (respuesta && respuesta.status === 200) {
      const datos: RespuestaProductos = await respuesta.json();
      setTotalProductos(datos.total);
      setSinStock(datos.productos.filter((producto) => producto.stock === 0).length);
      setDestacados(datos.productos.filter((producto) => producto.destacado).length);
    }
  };

  const obtenerCategorias = async () => {
    const respuesta = await listarCategorias();
    if (respuesta && respuesta.status === 200) {
      const datos: Categoria[] = await respuesta.json();
      setCategorias(datos);
    }
  };

  const buscar = (texto: string) => {
    setTermino(texto);
    setPagina(1);
  };

  const filtrarPorCategoria = (categoria: string) => {
    setCategoriaElegida(categoria);
    setPagina(1);
  };

  const borrar = async (producto: Producto) => {
    const resultado = await Swal.fire({
      title: '¿Borrar producto?',
      text: `Vas a borrar "${producto.nombre}". Esta acción no se puede deshacer.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, borrar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#FF5A36',
      cancelButtonColor: '#0B0B0C',
    });
    if (!resultado.isConfirmed) return;

    const respuesta = await borrarProducto(producto._id);
    // El backend responde 204 (sin contenido) cuando borra bien
    if (respuesta && respuesta.status === 204) {
      Swal.fire({
        title: 'Producto borrado',
        text: `"${producto.nombre}" se borró correctamente.`,
        icon: 'success',
        confirmButtonColor: '#0B0B0C',
      });
      obtenerProductos();
      obtenerResumen();
    } else {
      Swal.fire({
        title: 'No se pudo borrar',
        text: 'Intentá de nuevo en unos minutos.',
        icon: 'error',
        confirmButtonColor: '#0B0B0C',
      });
    }
  };

  // Prende o apaga "Mostrar en destacados" sin cambiar los demás datos
  const cambiarDestacado = async (producto: Producto) => {
    const respuesta = await editarProducto(producto._id, { destacado: !producto.destacado });
    if (respuesta && respuesta.status === 200) {
      obtenerProductos();
      obtenerResumen();
    } else {
      Swal.fire({
        title: 'No se pudo cambiar',
        text: 'Intentá de nuevo en unos minutos.',
        icon: 'error',
        confirmButtonColor: '#0B0B0C',
      });
    }
  };

  // Cada vez que cambia la página, la búsqueda o la categoría, le pedimos los productos al backend
  useEffect(() => {
    obtenerProductos();
  }, [pagina, termino, categoriaElegida]);

  useEffect(() => {
    obtenerCategorias();
    obtenerResumen();
  }, []);

  return (
    <section>
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gris">Panel</p>
          <h1 className="font-titulo text-5xl uppercase md:text-7xl">Productos</h1>
        </div>
        <Link
          to="/administrador/crear"
          aria-label="Nuevo producto"
          className="flex h-14 w-14 items-center justify-center rounded-full bg-negro text-xl text-lima md:h-auto md:w-auto md:px-7 md:py-4 md:text-sm md:font-bold md:uppercase"
        >
          <FaPlus className="md:mr-2" />
          <span className="hidden md:inline">Nuevo producto</span>
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <TarjetaResumen titulo="Productos" valor={totalProductos} />
        <TarjetaResumen titulo="Categorías" valor={categorias.length} />
        <TarjetaResumen titulo="Sin stock" valor={sinStock} colorValor="text-coral" />
        <TarjetaResumen titulo="Destacados" valor={destacados} colorValor="text-lima" oscura />
      </div>

      <div className="mt-8 text-negro md:rounded-3xl md:bg-white md:p-5">
        <div className="flex flex-col gap-3 md:flex-row">
          <label className="flex flex-1 items-center gap-3 rounded-full border border-gris/50 bg-white px-5 py-3">
            <FaMagnifyingGlass className="text-gris" />
            <input
              type="search"
              placeholder="Buscar producto..."
              value={termino}
              onChange={(e) => buscar(e.target.value)}
              minLength={2}
              maxLength={50}
              className="w-full outline-none placeholder:text-gris"
            />
          </label>
          <select
            value={categoriaElegida}
            onChange={(e) => filtrarPorCategoria(e.target.value)}
            aria-label="Filtrar por categoría"
            className="rounded-full border border-gris/50 bg-white px-5 py-3"
          >
            <option value="">Todas las categorías</option>
            {categorias.map((categoria) => (
              <option key={categoria._id} value={categoria._id}>
                {categoria.nombre}
              </option>
            ))}
          </select>
        </div>

        {/* Títulos de las columnas (solo en PC) */}
        <div className="mt-6 hidden grid-cols-[3rem_2fr_1.3fr_1fr_0.8fr_0.8fr_auto] gap-x-3 border-b border-hueso px-3 pb-3 text-xs font-semibold uppercase tracking-widest text-gris md:grid">
          <span className="col-span-2">Producto</span>
          <span>Categoría</span>
          <span>Precio</span>
          <span>Stock</span>
          <span>Destacado</span>
          <span className="w-40 text-right">Acciones</span>
        </div>

        {cargando && <p className="py-10 text-center text-gris">Cargando productos...</p>}

        {!cargando && hayError && (
          <p className="py-10 text-center font-semibold text-coral">
            No se pudo conectar con el servidor. Probá de nuevo en unos minutos.
          </p>
        )}

        {!cargando && !hayError && productos.length === 0 && (
          <p className="py-10 text-center text-gris">No hay productos para mostrar.</p>
        )}

        {!cargando && !hayError && productos.length > 0 && (
          <div className="mt-4 flex flex-col gap-3 md:mt-0 md:gap-0">
            {productos.map((producto) => (
              <FilaProducto
                key={producto._id}
                producto={producto}
                borrar={borrar}
                cambiarDestacado={cambiarDestacado}
              />
            ))}
          </div>
        )}

        <div className="mt-5 flex items-center justify-between">
          <p className="text-sm text-gris">
            Página {pagina} de {totalPaginas}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPagina(pagina - 1)}
              disabled={pagina === 1}
              aria-label="Página anterior"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-gris/50 bg-white disabled:opacity-40"
            >
              <FaArrowLeft />
            </button>
            <button
              type="button"
              onClick={() => setPagina(pagina + 1)}
              disabled={pagina >= totalPaginas}
              aria-label="Página siguiente"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-gris/50 bg-white disabled:opacity-40"
            >
              <FaArrowRight />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Administrador;