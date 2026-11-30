// Todas las peticiones al backend van en este archivo
const urlBase = (import.meta.env.VITE_API_FULLSPORT?.trim() ||
  (import.meta.env.DEV ? 'http://localhost:3000/api' : '/api')).replace(/\/+$/, '');
const urlProductos = urlBase + '/productos';
const urlCategorias = urlBase + '/categorias';

export const listarProductos = async (pagina = 1, limite = 15, termino = '', signal?: AbortSignal) => {
  try {
    const respuesta = await fetch(
      `${urlProductos}?pagina=${pagina}&limite=${limite}&termino=${encodeURIComponent(termino)}`,
      { signal }
    );
    return respuesta;
  } catch (error) {
    if (!signal?.aborted) console.error(error);
  }
};

export const obtenerProducto = async (id: string) => {
  try {
    const respuesta = await fetch(`${urlProductos}/${id}`);
    return respuesta;
  } catch (error) {
    console.error(error);
  }
};

export const listarCategorias = async () => {
  try {
    const respuesta = await fetch(urlCategorias);
    return respuesta;
  } catch (error) {
    console.error(error);
  }
};

export interface DatosNuevoProducto {
  nombre: string;
  categoria: string;
  descripcion: string;
  precio: number;
  stock: number;
  imagen: string;
}

const solicitarCambioProducto = async (url: string, opciones: RequestInit, mensaje: string) => {
  const respuesta = await fetch(url, opciones).catch(() => {
    throw new Error('No se pudo conectar con el servidor de productos');
  });
  if (respuesta.ok) return;

  const datos = await respuesta.json().catch(() => null);
  throw new Error(typeof datos?.mensaje === 'string' ? datos.mensaje : mensaje);
};

export const crearProducto = (datos: DatosNuevoProducto, token: string) =>
  solicitarCambioProducto(urlProductos, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  }, 'No se pudo crear el producto');

export const eliminarProducto = (id: string, token: string) =>
  solicitarCambioProducto(`${urlProductos}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  }, 'No se pudo eliminar el producto');
