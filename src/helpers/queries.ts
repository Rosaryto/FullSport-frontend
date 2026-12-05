import type { CategoriaFormulario } from '../interfaces/Categoria';
import type { ProductoFormulario } from '../interfaces/Producto';
import type { CrearOrdenPayload } from '../datosProductosCarrito/TiposProductoCarrito';

// Todas las peticiones al backend van en este archivo
const urlBase = import.meta.env.VITE_API_FULLSPORT;
const urlProductos = urlBase + '/productos';
const urlCategorias = urlBase + '/categorias';
const urlCarrito = urlBase + '/carrito';
const urlOrdenes = urlBase + '/ordenes';
const urlBusquedas = urlBase + '/busquedas';

export const listarProductos = async (
  pagina = 1,
  limite = 15,
  termino = '',
  categoria = '',
  signal?: AbortSignal,
  orden = ''
) => {
  try {
    const urlOrden = orden ? `&orden=${encodeURIComponent(orden)}` : '';
    const respuesta = await fetch(
      `${urlProductos}?pagina=${pagina}&limite=${limite}&termino=${encodeURIComponent(termino)}&categoria=${encodeURIComponent(categoria)}${urlOrden}`,
      { signal }
    );
    return respuesta;
  } catch (error) {
    if (!signal?.aborted) console.error(error);
  }
};

// Productos marcados como destacados en el panel (los usa el slider del inicio)
export const listarDestacados = async (limite = 10) => {
  try {
    const respuesta = await fetch(`${urlProductos}?destacado=true&limite=${limite}`);
    return respuesta;
  } catch (error) {
    console.error(error);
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

export const listarBusquedasPopulares = async (limite = 4) => {
  try {
    const respuesta = await fetch(`${urlBusquedas}/populares?limite=${limite}`);
    return respuesta;
  } catch (error) {
    console.error(error);
  }
};

// Las rutas protegidas (crear, editar, borrar, carrito) llevan credentials: 'include'
// Cada responsable agrega acá las funciones de su parte.

// F02 · Administrador · Rosario
// Productos: viajan como JSON (la imagen es un link)
export const crearProducto = async (producto: ProductoFormulario) => {
  try {
    const respuesta = await fetch(urlProductos, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(producto),
    });
    return respuesta;
  } catch (error) {
    console.error(error);
  }
};

// Con PATCH se mandan solo los datos que cambian
export const editarProducto = async (id: string, producto: Partial<ProductoFormulario>) => {
  try {
    const respuesta = await fetch(`${urlProductos}/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(producto),
    });
    return respuesta;
  } catch (error) {
    console.error(error);
  }
};

// Imagen: se manda el archivo y el backend la sube a Cloudinary y devuelve { url }
export const subirImagen = async (archivo: File) => {
  try {
    const datos = new FormData();
    datos.append('imagen', archivo);
    const respuesta = await fetch(urlBase + '/imagenes', {
      method: 'POST',
      credentials: 'include',
      body: datos,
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

// Carrito: todas las rutas requieren sesión (cookie HttpOnly)
export const obtenerCarrito = async () => {
  try {
    const respuesta = await fetch(urlCarrito, {
      method: 'GET',
      credentials: 'include',
    });
    return respuesta;
  } catch (error) {
    console.error(error);
  }
};

export const agregarAlCarrito = async (productoId: string, cantidad = 1) => {
  try {
    const respuesta = await fetch(urlCarrito, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ productoId, cantidad }),
    });
    return respuesta;
  } catch (error) {
    console.error(error);
  }
};

export const restarUnidadCarrito = async (productoId: string) => {
  try {
    const respuesta = await fetch(`${urlCarrito}/productos/${productoId}/restar`, {
      method: 'PATCH',
      credentials: 'include',
    });
    return respuesta;
  } catch (error) {
    console.error(error);
  }
};

export const eliminarProductoCarrito = async (productoId: string) => {
  try {
    const respuesta = await fetch(`${urlCarrito}/productos/${productoId}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    return respuesta;
  } catch (error) {
    console.error(error);
  }
};

export const vaciarCarrito = async () => {
  try {
    const respuesta = await fetch(urlCarrito, {
      method: 'DELETE',
      credentials: 'include',
    });
    return respuesta;
  } catch (error) {
    console.error(error);
  }
};

// Crea la orden en el backend y devuelve la orden de Mercado Pago con checkout_url
export const crearOrdenPago = async (datos: CrearOrdenPayload) => {
  try {
    const respuesta = await fetch(urlOrdenes, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(datos),
    });
    return respuesta;
  } catch (error) {
    console.error(error);
  }
};

export const obtenerOrden = async (id: string) => {
  try {
    const respuesta = await fetch(`${urlOrdenes}/${id}`, {
      method: 'GET',
      credentials: 'include',
    });
    return respuesta;
  } catch (error) {
    console.error(error);
  }
};

// Lista todas las órdenes del usuario autenticado
export const listarOrdenes = async () => {
  try {
    const respuesta = await fetch(urlOrdenes, {
      method: 'GET',
      credentials: 'include',
    });
    return respuesta;
  } catch (error) {
    console.error(error);
  }
};
