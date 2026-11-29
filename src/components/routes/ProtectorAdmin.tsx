import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../../context/AuthContext.tsx';

// Solo deja pasar al administrador.
// La sesión y el rol provienen de AuthContext (fuente única de verdad),
// nunca de AppContext ni de localStorage.
const ProtectorAdmin = () => {
  const { isAuthenticated, isLoading, user } = useAuth();

  // Mientras se recupera la sesión no se redirige: evitaría sacar
  // a un admin que todavía está cargando.
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0B0C] px-6">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#D4FF3A]">
          Verificando sesión...
        </p>
      </div>
    );
  }

  if (!isAuthenticated || user?.rol !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default ProtectorAdmin;
