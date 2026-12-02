import type { AdminFormulario } from '../interfaces/Usuario';

// Peticiones del administrador sobre los usuarios (todas son rutas protegidas)
const urlUsuarios = import.meta.env.VITE_API_FULLSPORT + '/usuarios';

export const listarUsuarios = async () => {
  try {
    const respuesta = await fetch(urlUsuarios, { credentials: 'include' });
    return respuesta;
  } catch (error) {
    console.error(error);
  }
};

// Los usuarios no se borran: se suspenden o se reactivan
export const cambiarEstadoUsuario = async (id: string, suspendido: boolean) => {
  try {
    const respuesta = await fetch(`${urlUsuarios}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ suspendido }),
    });
    return respuesta;
  } catch (error) {
    console.error(error);
  }
};

// Solo un administrador puede crear otro administrador
export const crearAdministrador = async (admin: AdminFormulario) => {
  try {
    const respuesta = await fetch(`${urlUsuarios}/admin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(admin),
    });
    return respuesta;
  } catch (error) {
    console.error(error);
  }
};
