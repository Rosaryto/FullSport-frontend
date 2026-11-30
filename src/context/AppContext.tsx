import { createContext, useContext } from 'react';

// Lo que compartimos entre componentes (se completa a medida que avanzamos)
// La sesión y el rol viven en AuthContext (fuente única de verdad).
export interface ContextoApp {
  cantidadFavoritos: number;
  setCantidadFavoritos: (valor: number) => void;
  cantidadCarrito: number;
  setCantidadCarrito: (valor: number) => void;
  favoritos: ReadonlySet<string>;
  carrito: ReadonlySet<string>;
  alternarFavorito: (id: string) => void;
  agregarAlCarrito: (id: string) => void;
}

export const AppContext = createContext<ContextoApp | undefined>(undefined);

export const useAppContext = () => {
  const contexto = useContext(AppContext);
  if (!contexto) {
    throw new Error('El contexto tiene que usarse dentro de un Provider');
  }
  return contexto;
};
