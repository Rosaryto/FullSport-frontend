import { createContext, useContext } from 'react';

// Lo que compartimos entre componentes (se completa a medida que avanzamos)
export interface ContextoApp {
  usuarioLogueado: boolean;
  setUsuarioLogueado: (valor: boolean) => void;
  esAdmin: boolean;
  setEsAdmin: (valor: boolean) => void;
  cantidadFavoritos: number;
  setCantidadFavoritos: (valor: number) => void;
  cantidadCarrito: number;
  setCantidadCarrito: (valor: number) => void;
}

export const AppContext = createContext<ContextoApp | undefined>(undefined);

export const useAppContext = () => {
  const contexto = useContext(AppContext);
  if (!contexto) {
    throw new Error('El contexto tiene que usarse dentro de un Provider');
  }
  return contexto;
};
