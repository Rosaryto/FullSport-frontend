// Producto tal como lo devuelve el backend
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

// Lo que completa el administrador en el formulario (sin _id y con el archivo de imagen)
export interface ProductoFormulario {
  nombre: string;
  descripcion: string;
  categoria: string;
  precio: number;
  stock: number;
  destacado: boolean;
  imagen: FileList;
}

// Lo que devuelve el backend cuando pedimos una página de productos
export interface RespuestaProductos {
  productos: Producto[];
  totalPaginas: number;
  totalProductos: number;
  sinStock: number;
  destacados: number;
}
