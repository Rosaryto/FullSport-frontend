import { Navigate, Outlet } from 'react-router';
import { useAppContext } from '../../context/AppContext';

// Solo deja pasar al administrador
const ProtectorAdmin = () => {
  const { usuarioLogueado, esAdmin } = useAppContext();
  if (!usuarioLogueado || !esAdmin) {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
};

export default ProtectorAdmin;
