import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";

import {
  logoutUser,
  getSession,
} from "../service/AuthService.ts";

// Información del usuario
export interface User {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  rol: "admin" | "cliente";
}

// Información que manejará el contexto
interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (userData: User) => void;
  logout: () => Promise<void>;
}

// Crear contexto
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Proveedor
interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // ==========================================
  // COMPROBAR SESIÓN AL CARGAR LA APLICACIÓN
  // ==========================================

  useEffect(() => {
    const recuperarSesion = async () => {
      try {
        // GET /api/auth/sesion responde 200 siempre: si no hay sesión,
        // devuelve null (sin 401 en DevTools ni errores en consola).
        const usuario = await getSession();

        setUser(usuario);

      } catch (error) {
        // Solo errores reales del servidor (500, red, etc.).
        console.error("La sesión no es válida:", error);

        setUser(null);

      } finally {
        setIsLoading(false);
      }
    };

    recuperarSesion();
  }, []);

  // ==========================================
  // INICIAR SESIÓN
  // ==========================================

  const login = (userData: User) => {
    // El JWT vive solo en la cookie HttpOnly; no se usa localStorage.
    setUser(userData);
  };

  // ==========================================
  // CERRAR SESIÓN
  // ==========================================

  const logout = async () => {
    try {
      // Limpia la cookie en el backend; logoutUser también limpia
      // localStorage en su bloque finally (aunque falle la petición).
      await logoutUser();
    } finally {
      // Garantiza el cierre de estado aunque falle la petición al endpoint.
      setUser(null);
    }
  };

  const isAuthenticated = user !== null;

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// ==========================================
// HOOK PERSONALIZADO
// ==========================================

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth debe utilizarse dentro de un AuthProvider"
    );
  }

  return context;
};