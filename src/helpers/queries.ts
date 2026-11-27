// Todas las peticiones al backend van en este archivo
const urlBase = import.meta.env.VITE_API_FULLSPORT;
const urlProductos = urlBase + '/productos';
const urlCategorias = urlBase + '/categorias';

export const listarProductos = async (pagina = 1, limite = 15, termino = '') => {
  try {
    const respuesta = await fetch(
      `${urlProductos}?pagina=${pagina}&limite=${limite}&termino=${termino}`
    );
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

// Las rutas protegidas (crear, editar, borrar, carrito) llevan credentials: 'include'
// Cada responsable agrega acá las funciones de su parte.
