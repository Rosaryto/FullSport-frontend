import { listarProductos } from './queries';

export interface ProductoCatalogo {
  _id: string;
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
  imagen?: string;
  descripcion?: string;
}

// Un slide del slider de destacados: el catálogo trae los campos básicos y,
// cuando el backend lo mande, se suma la descripción.
export interface SlideDestacado extends ProductoCatalogo {
  descripcion?: string;
}

interface PaginaCatalogo {
  productos: ProductoCatalogo[];
  total: number;
  totalPaginas: number;
}

// Valida la forma de una página del catálogo; null si no tiene lo esperado.
const validarPaginaCatalogo = (datos: unknown): PaginaCatalogo | null => {
  if (typeof datos !== 'object' || datos === null) return null;
  const { productos, total, totalPaginas } = datos as Partial<PaginaCatalogo>;
  if (!Array.isArray(productos)) return null;
  if (typeof total !== 'number' || !Number.isSafeInteger(total) || total < 0) return null;
  if (typeof totalPaginas !== 'number' || !Number.isSafeInteger(totalPaginas) || totalPaginas < 0) {
    return null;
  }
  return { productos, total, totalPaginas };
};

// Valida la forma de un producto del catálogo y normaliza sus campos
// opcionales; null si no tiene lo esperado (solo lee datos ya traídos por los
// helpers; acá no se hacen fetch).
export const aProductoCatalogo = (dato: unknown): ProductoCatalogo | null => {
  if (typeof dato !== 'object' || dato === null) return null;
  const producto = dato as Record<string, unknown>;
  if (
    typeof producto._id !== 'string' ||
    typeof producto.nombre !== 'string' ||
    typeof producto.categoria !== 'string' ||
    typeof producto.precio !== 'number' ||
    typeof producto.stock !== 'number'
  ) return null;
  return {
    _id: producto._id,
    nombre: producto.nombre,
    categoria: producto.categoria,
    precio: producto.precio,
    stock: producto.stock,
    imagen: typeof producto.imagen === 'string' ? producto.imagen : undefined,
    descripcion: typeof producto.descripcion === 'string' ? producto.descripcion : undefined,
  };
};

// Un slide del destacados tiene la misma forma que un producto del catálogo.
export const aSlide = (dato: unknown): SlideDestacado | null => aProductoCatalogo(dato);

export const cargarPaginaCatalogo = async (
  pagina: number,
  limite: number,
  signal: AbortSignal,
): Promise<PaginaCatalogo> => {
  const respuesta = await listarProductos(pagina, limite, '', signal);
  if (!respuesta?.ok) throw new Error('No se pudo cargar el catálogo');

  const datos = validarPaginaCatalogo(await respuesta.json());
  if (!datos) throw new Error('La respuesta del catálogo no tiene el formato esperado');

  // Descarta los productos que no cumplan la forma esperada (regla 6).
  const productos = datos.productos
    .map(aProductoCatalogo)
    .filter((producto): producto is ProductoCatalogo => producto !== null);
  return { ...datos, productos };
};

// Primeros productos marcados como destacados en la base de datos. Si el
// backend todavía no soporta el filtro devuelve los primeros productos del
// catálogo y, si no hay ninguno, hace un segundo intento sin el filtro.
export const cargarDestacados = async (signal: AbortSignal): Promise<SlideDestacado[]> => {
  const respuesta = await listarProductos(1, 4, '', signal, true);
  if (!respuesta?.ok) throw new Error('No se pudieron cargar los productos destacados');

  const datos = validarPaginaCatalogo(await respuesta.json());
  if (!datos) throw new Error('La respuesta del catálogo no tiene el formato esperado');

  const destacados = datos.productos.map(aSlide).filter((slide): slide is SlideDestacado => slide !== null);
  if (destacados.length > 0) return destacados.slice(0, 4);

  // Sin destacados: fallback a los primeros productos del catálogo.
  const pagina = await cargarPaginaCatalogo(1, 4, signal);
  return pagina.productos.map(aSlide).filter((slide): slide is SlideDestacado => slide !== null);
};
