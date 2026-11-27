import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";

import { logoutUser, getSession } from "../service/AuthService.ts";

// Info del usuario
export interface User {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  rol: "admin" | "cliente";
}

// Info que manejará el contexto
interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (userData: User) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // COMPROBAR SESIÓN AL CARGAR LA APLICACIÓN
  useEffect(() => {
    const recuperarSesion = async () => {
      try {
        const usuario = await getSession();

        setUser(usuario);
      } catch (error) {
        console.error("La sesión no es válida:", error);

        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    recuperarSesion();
  }, []);

  // INICIAR SESIÓN
  const login = (userData: User) => {
    // El JWT vive solo en la cookie HttpOnly; no se usa localStorage.
    setUser(userData);
  };
  // CERRAR SESIÓN
  const logout = async () => {
    try {
      // Limpia la cookie en el backend; logoutUser también limpia
      // localStorage en su bloque finally (aunque falle la petición).
      await logoutUser();
    } finally {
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

// HOOK PERSONALIZADO
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth debe utilizarse dentro de un AuthProvider");
  }

  return context;
};
