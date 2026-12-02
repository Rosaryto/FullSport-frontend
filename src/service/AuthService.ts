const API_BASE_URL = import.meta.env.VITE_API_FULLSPORT;

const API_URL = `${API_BASE_URL}/auth`;
const API_USUARIOS_URL = `${API_BASE_URL}/usuarios`;

// Datos para registrar un usuario
export interface RegisterData {
  nombre: string;
  apellido: string;
  email: string;
  password: string;
}

// Datos para iniciar sesión
export interface LoginData {
  email: string;
  password: string;
  recordarSesion?: boolean;
}

// Información del usuario
export interface UserData {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  rol: "admin" | "cliente";
}

//verificar correo
export interface VerifyEmailData {
  email: string;
  codigo: string;
}

//solicitar recuperación
export interface RecoveryData {
  email: string;
}

//verificar recuperación
export interface VerifyRecoveryData {
  email: string;
  codigo: string;
}

// Datos para restablecer contraseña
export interface ResetPasswordData {
  email: string;
  tokenRecuperacion: string;
  nuevaPassword: string;
}

// FUNCIÓN GENERAL PARA LAS PETICIONES
const realizarPeticion = async (endpoint: string, data: object) => {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    // Envía y acepta cookies HttpOnly (CORS con credentials)
    credentials: "include",
    body: JSON.stringify(data),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.mensaje || "Ocurrió un error");
  }

  return result;
};

// REGISTRAR USUARIO
export const registerUser = async (data: RegisterData) => {
  return realizarPeticion("/register", data);
};

// VERIFICAR CORREO ELECTRÓNICO
export const verifyEmail = async (data: VerifyEmailData) => {
  return realizarPeticion("/verificar-correo", data);
};

// REENVIAR CÓDIGO DE VERIFICACIÓN
export const resendVerificationCode = async (data: RecoveryData) => {
  return realizarPeticion("/reenviar-codigo", data);
};

// INICIAR SESIÓN
export const loginUser = async (data: LoginData) => {
  // El JWT viaja en la cookie HttpOnly (Set-Cookie del backend).
  // No se almacena en localStorage.
  return realizarPeticion("/login", data);
};

// CONSULTAR SESIÓN ACTIVA
export const getSession = async (): Promise<UserData | null> => {
  const response = await fetch(`${API_URL}/sesion`, {
    method: "GET",
    credentials: "include",
  });

  const result = await response.json();

  // Erroresdel servidor
  if (!response.ok) {
    throw new Error(result.mensaje || "No se pudo consultar la sesión");
  }

  // Sin sesión activa.
  if (!result.autenticado || !result.usuario) {
    return null;
  }
  return {
    ...result.usuario,
    id: result.usuario._id || result.usuario.id,
  };
};

// OBTENER PERFIL DEL USUARIO
export const getUserProfile = async (): Promise<UserData | null> => {
  const response = await fetch(`${API_USUARIOS_URL}/perfil`, {
    method: "GET",
    credentials: "include",
  });
  if (response.status === 401) {
    return null;
  }
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.mensaje || "No se pudo obtener el perfil");
  }
  return {
    ...result.usuario,
    id: result.usuario._id || result.usuario.id,
  };
};
// CERRAR SESIÓN
export const logoutUser = async () => {
  try {
    // limpia la cookie HttpOnly.
    await fetch(`${API_URL}/logout`, {
      method: "POST",
      credentials: "include",
    });
  } finally {
    // Limpieza local siempre, aunque falle la petición.
    // "token" solo por si quedaron datos de la versión anterior a la migración.
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
  }
};

// SOLICITAR RECUPERACIÓN DE CONTRASEÑA
export const requestPasswordRecovery = async (data: RecoveryData) => {
  return realizarPeticion("/solicitar-recuperacion", data);
};

// VERIFICAR CÓDIGO DE RECUPERACIÓN
export const verifyRecoveryCode = async (data: VerifyRecoveryData) => {
  return realizarPeticion("/verificar-recuperacion", data);
};

// RESTABLECER CONTRASEÑA
export const resetPassword = async (data: ResetPasswordData) => {
  return realizarPeticion("/restablecer-password", data);
};
