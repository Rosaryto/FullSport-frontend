import { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useAuth } from './AuthContext';
import type { Categoria } from '../interfaces/Categoria';
import { listarCategorias } from '../helpers/queries';
import type { Producto } from '../interfaces/Producto';

export type ProductoFavorito = Pick<Producto, '_id' | 'nombre' | 'imagen' | 'precio' | 'categoria' | 'stock'>;

type ProductoFavoritoBackend = Omit<ProductoFavorito, 'categoria'> & {
  categoria: string | Categoria | null;
};

interface EstadoFavoritos {
  productos: ProductoFavorito[];
  cargando: boolean;
  guardando: boolean;
  error: string;
  recargar: () => void;
  cambiarFavorito: (producto: ProductoFavorito) => Promise<void>;
}

const FavoritosContext = createContext<EstadoFavoritos | null>(null);
const urlFavoritos = `${import.meta.env.VITE_API_FULLSPORT}/favoritos`;

export const useFavoritos = () => {
  const contexto = useContext(FavoritosContext);
  if (!contexto) throw new Error('Falta el proveedor de favoritos.');
  return contexto;
};

export const FavoritosProvider = ({ children }: { children: ReactNode }) => {
  const { isAuthenticated, user } = useAuth();
  const usuarioId = isAuthenticated ? user?.id : undefined;

  return <FavoritosSesion key={usuarioId} activo={Boolean(usuarioId)}>{children}</FavoritosSesion>;
};

const FavoritosSesion = ({ activo, children }: { activo: boolean; children: ReactNode }) => {
  const [productos, setProductos] = useState<ProductoFavorito[]>([]);
  const [cargando, setCargando] = useState(activo);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [cargaCorrecta, setCargaCorrecta] = useState(false);
  const [intento, setIntento] = useState(0);
  const pendiente = useRef(false);

  useEffect(() => {
    if (!activo) return;
    const controlador = new AbortController();

    const cargar = async () => {
      try {
        const respuesta = await fetch(urlFavoritos, {
          credentials: 'include',
          signal: controlador.signal,
        });
        if (!respuesta.ok) throw new Error('No se pudieron cargar tus favoritos.');
        const datos: { productos: ProductoFavoritoBackend[] } = await respuesta.json();
        if (controlador.signal.aborted) return;
        const tieneIds = datos.productos.some(({ categoria }) =>
          typeof categoria === 'string' && /^[a-f\d]{24}$/i.test(categoria));
        const categorias = tieneIds ? await listarCategorias() : undefined;
        const lista: Categoria[] = categorias?.ok ? await categorias.json().catch(() => []) : [];
        const nombres = new Map(lista.map(({ _id, nombre }) => [_id, nombre]));
        if (controlador.signal.aborted) return;
        setProductos(datos.productos.map((producto) => ({
          ...producto,
          categoria: typeof producto.categoria === 'string'
            ? nombres.get(producto.categoria) ?? (/^[a-f\d]{24}$/i.test(producto.categoria) ? '' : producto.categoria)
            : producto.categoria?.nombre ?? '',
        })));
        setCargaCorrecta(true);
      } catch {
        if (!controlador.signal.aborted) setError('No se pudieron cargar tus favoritos.');
      } finally {
        if (!controlador.signal.aborted) setCargando(false);
      }
    };

    void cargar();
    return () => controlador.abort();
  }, [activo, intento]);

  const recargar = () => {
    if (!activo || cargando || pendiente.current) return;
    setError('');
    setCargando(true);
    setCargaCorrecta(false);
    setIntento((anterior) => anterior + 1);
  };

  const cambiarFavorito = async (producto: ProductoFavorito) => {
    if (!activo || !cargaCorrecta || pendiente.current) return;

    const quitar = productos.some(({ _id }) => _id === producto._id);
    pendiente.current = true;
    setGuardando(true);
    setError('');
    try {
      const respuesta = await fetch(`${urlFavoritos}/${encodeURIComponent(producto._id)}`, {
        method: quitar ? 'DELETE' : 'POST',
        credentials: 'include',
      });
      if (!respuesta.ok) {
        const datos = await respuesta.json().catch(() => null);
        throw new Error(datos?.mensaje || 'No se pudo actualizar el favorito.');
      }
      setProductos((anteriores) => quitar
        ? anteriores.filter(({ _id }) => _id !== producto._id)
        : [...anteriores, producto]);
    } catch (fallo) {
      setError(fallo instanceof Error ? fallo.message : 'No se pudo actualizar el favorito.');
    } finally {
      pendiente.current = false;
      setGuardando(false);
    }
  };

  return (
    <FavoritosContext.Provider value={{ productos, cargando, guardando, error, recargar, cambiarFavorito }}>
      {children}
    </FavoritosContext.Provider>
  );
};
