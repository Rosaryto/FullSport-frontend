import type { Categoria } from './Categoria';

// Producto con la categoría como texto (así lo usan las tarjetas y los favoritos)
export interface Producto {
  _id: string;
  nombre: string;
  descripcion: string;
  categoria: string;
  precio: number;
  stock: number;
  destacado: boolean;
  imagen: string;
}

// Así llega un producto del backend: la categoría viene con su _id y su nombre
export interface ProductoBackend extends Omit<Producto, 'categoria'> {
  categoria: Categoria | null;
}

// Lo que completa el administrador en el formulario (sin _id).
// La categoría es el _id de la categoría y la imagen es un link
export interface ProductoFormulario {
  nombre: string;
  descripcion: string;
  categoria: string;
  precio: number;
  stock: number;
  destacado: boolean;
  imagen: string;
}

// Lo que devuelve el backend cuando pedimos una página de productos
export interface RespuestaProductos {
  productos: ProductoBackend[];
  total: number;
  totalPaginas: number;
}