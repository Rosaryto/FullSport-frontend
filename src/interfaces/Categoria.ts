// Categoría tal como la devuelve el backend
export interface Categoria {
  _id: string;
  nombre: string;
  descripcion?: string;
}

// Lo que completa el administrador en el formulario (sin _id)
export type CategoriaFormulario = Omit<Categoria, '_id'>;
