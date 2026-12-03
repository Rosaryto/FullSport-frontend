// Usuario tal como lo devuelve el backend (nunca viene la contraseña)
export interface Usuario {
  _id: string;
  nombre: string;
  email: string;
  rol: 'admin' | 'cliente';
  suspendido: boolean;
}

// Lo que completa el administrador para crear otro administrador
export interface AdminFormulario {
  nombre: string;
  email: string;
  password: string;
}
