// Usuario tal como lo devuelve el backend (nunca viene la contraseña)
export interface Usuario {
  _id: string;
  nombre: string;
  apellido: string;
  email: string;
  rol: 'admin' | 'cliente';
  activo: boolean;
}

// Lo que completa el administrador para crear otro administrador
export interface AdminFormulario {
  nombre: string;
  apellido: string;
  email: string;
  password: string;
}
