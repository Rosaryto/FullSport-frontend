import type { CategoriaFormulario } from '../interfaces/Categoria';

// Todas las peticiones al backend van en este archivo
const urlBase = import.meta.env.VITE_API_FULLSPORT;
const urlProductos = urlBase + '/productos';
const urlCategorias = urlBase + '/categorias';

export const listarProductos = async (
  pagina = 1,
  limite = 15,
  termino = '',
  categoria = '',
  signal?: AbortSignal
) => {
  try {
    const respuesta = await fetch(
      `${urlProductos}?pagina=${pagina}&limite=${limite}&termino=${encodeURIComponent(termino)}&categoria=${encodeURIComponent(categoria)}`,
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

// Las rutas protegidas (crear, editar, borrar, carrito) llevan credentials: 'include'
// Cada responsable agrega acá las funciones de su parte.

// F02 · Administrador · Rosario
// Productos: viajan como form data porque llevan el archivo de imagen
export const crearProducto = async (producto: FormData) => {
  try {
    const respuesta = await fetch(urlProductos, {
      method: 'POST',
      credentials: 'include',
      body: producto,
    });
    return respuesta;
  } catch (error) {
    console.error(error);
  }
};

export const editarProducto = async (id: string, producto: FormData) => {
  try {
    const respuesta = await fetch(`${urlProductos}/${id}`, {
      method: 'PUT',
      credentials: 'include',
      body: producto,
    });
    return respuesta;
  } catch (error) {
    console.error(error);
  }
};

export const borrarProducto = async (id: string) => {
  try {
    const respuesta = await fetch(`${urlProductos}/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    return respuesta;
  } catch (error) {
    console.error(error);
  }
};

// Categorías: viajan como JSON
export const crearCategoria = async (categoria: CategoriaFormulario) => {
  try {
    const respuesta = await fetch(urlCategorias, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(categoria),
    });
    return respuesta;
  } catch (error) {
    console.error(error);
  }
};

export const editarCategoria = async (id: string, categoria: CategoriaFormulario) => {
  try {
    const respuesta = await fetch(`${urlCategorias}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(categoria),
    });
    return respuesta;
  } catch (error) {
    console.error(error);
  }
};

export const borrarCategoria = async (id: string) => {
  try {
    const respuesta = await fetch(`${urlCategorias}/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    return respuesta;
  } catch (error) {
    console.error(error);
  }
};
