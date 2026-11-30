import { listarProductos } from './queries';

export interface ProductoCatalogo {
  _id: string;
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
  imagen?: string;
}

interface PaginaCatalogo {
  productos: ProductoCatalogo[];
  total: number;
  totalPaginas: number;
}

export const cargarPaginaCatalogo = async (
  pagina: number,
  limite: number,
  signal: AbortSignal,
): Promise<PaginaCatalogo> => {
  const respuesta = await listarProductos(pagina, limite, '', '', signal);
  if (!respuesta?.ok) throw new Error('No se pudo cargar el catálogo');

  const datos: Omit<PaginaCatalogo, 'productos'> & {
    productos: (Omit<ProductoCatalogo, 'categoria'> & {
      categoria: { _id: string; nombre: string } | string | null;
    })[];
  } = await respuesta.json();
  if (!Array.isArray(datos.productos) || !Number.isSafeInteger(datos.total) || datos.total < 0 ||
    !Number.isSafeInteger(datos.totalPaginas) || datos.totalPaginas < 0) {
    throw new Error('La respuesta del catálogo no tiene el formato esperado');
  }
  return {
    ...datos,
    productos: datos.productos.map((producto) => ({
      ...producto,
      categoria: typeof producto.categoria === 'string'
        ? producto.categoria
        : producto.categoria?.nombre ?? '',
    })),
  };
};
