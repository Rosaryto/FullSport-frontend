import { useEffect, useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext.tsx";
import LoginModal from "./auth/LoginModal.tsx";
import RegisterModal from "./auth/RegisterModal.tsx";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router";
import { AppContext } from "./context/AppContext";
import { FavoritosProvider } from "./context/FavoritosContext";
import Menu from "./components/shared/Menu";
import Footer from "./components/shared/Footer";
import PantallaCarga from "./components/shared/PantallaCarga";
import VolverArriba from "./components/shared/VolverArriba";
import Inicio from "./components/pages/Inicio";
import Destacados from "./components/pages/Destacados";
import DetalleProducto from "./components/pages/DetalleProducto";
import Carrito from "./components/pages/Carrito";
import Favoritos from "./components/pages/Favoritos";
import Busqueda from "./components/pages/Busqueda";
import MisCompras from "./components/pages/MisCompras";
import RecuperarPassword from "./components/pages/RecuperarPassword.tsx";
import Contacto from "./components/pages/Contacto";
import Ayuda from "./components/pages/Ayuda";
import PagoExitoso from "./components/pages/PagoExitoso";
import PagoFallido from "./components/pages/PagoFallido";
import PagoPendiente from "./components/pages/PagoPendiente";
import Administrador from "./components/pages/Administrador";
import FormularioProducto from "./components/pages/FormularioProducto";
import PanelAdmin from "./components/pages/administrador/PanelAdmin";
import AdminCategorias from "./components/pages/administrador/AdminCategorias";
import AdminUsuarios from "./components/pages/administrador/AdminUsuarios";
import Error404 from "./components/pages/Error404";
import ProtectorAdmin from "./components/routes/ProtectorAdmin";
import { obtenerCarrito } from "./helpers/queries";

const RUTA_RECUPERACION = "/RecuperarPassword";

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [cantidadCarrito, setCantidadCarrito] = useState(0);
  const [isLoginOpen, setIsLoginOpen] = useState(true);

  useEffect(() => {
    if (isLoading || !isAuthenticated) return;

    let activo = true;

    const cargarContadorCarrito = async () => {
      const respuesta = await obtenerCarrito();
      if (!activo || !respuesta?.ok) return;

      const datos = await respuesta.json().catch(() => null);
      if (!activo || !Array.isArray(datos?.items)) return;

      const total = datos.items.reduce(
        (acumulado: number, item: { cantidad: number }) =>
          acumulado + item.cantidad,
        0,
      );
      setCantidadCarrito(total);
    };

    void cargarContadorCarrito();

    return () => {
      activo = false;
    };
  }, [isAuthenticated, isLoading]);

  const rutaActual = location.pathname.toLowerCase().replace(/\/+$/, "");
  const enAtencion = rutaActual === "/contacto" || rutaActual === "/ayuda";
  const enPago =
    rutaActual.startsWith("/pago") ||
    rutaActual === "/pago-exitoso" ||
    rutaActual === "/pago-fallido";
  const rutaPublicaSinModal =
    enAtencion || enPago || rutaActual === RUTA_RECUPERACION.toLowerCase();

  // Abre el login desde el menú o desde la página de pago.
  const abrirLogin = () => {
    navigate("/");
    setIsRegisterOpen(false);
    setIsLoginOpen(true);
  };

  // SESIÓN → MODALES
  // Cambios de sesión durante el render (patrón "adjusting state when
  // props change"): al entrar con sesión el login queda cerrado; al
  // cerrar sesión vuelve a abrirse, como en TURQUESA.
  const [sesionActual, setSesionActual] = useState(isAuthenticated);
  if (sesionActual !== isAuthenticated) {
    setSesionActual(isAuthenticated);
    setIsLoginOpen(!isAuthenticated);
    setIsRegisterOpen(false);
  }

  if (isLoading && !enAtencion) {
    return <PantallaCarga texto="Cargando FULL SPORT..." />;
  }

  return (
    <AppContext.Provider
      value={{
        cantidadCarrito: isAuthenticated ? cantidadCarrito : 0,
        setCantidadCarrito,
      }}
    >
      {/* Acá solo se pasan las acciones de sesión. Se navega a "/" para
          que los modales puedan abrirse desde las páginas de acceso público. */}
      <VolverArriba />
      <Menu
        onOpenLogin={abrirLogin}
        onOpenRegister={() => {
          navigate("/");
          setIsLoginOpen(false);
          setIsRegisterOpen(true);
        }}
      />
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/destacados" element={<Destacados />} />
        <Route path="/producto/:id" element={<DetalleProducto />} />
        <Route path="/carrito" element={<Carrito />} />
        <Route path="/favoritos" element={<Favoritos />} />
        <Route path="/mis-compras" element={<MisCompras />} />
        <Route path="/busqueda" element={<Busqueda />} />
        <Route
          path={RUTA_RECUPERACION}
          element={
            <RecuperarPassword
              onBackToLogin={() => {
                navigate("/");
                setIsLoginOpen(true);
                setIsRegisterOpen(false);
              }}
            />
          }
        />
        <Route path="/contacto" element={<Contacto />} />
        <Route path="/ayuda" element={<Ayuda />} />
        <Route path="/pago/exito" element={<PagoExitoso onOpenLogin={abrirLogin} />} />
        <Route path="/pago/error" element={<PagoFallido onOpenLogin={abrirLogin} />} />
        <Route path="/pago/pendiente" element={<PagoPendiente onOpenLogin={abrirLogin} />} />
        <Route path="/pago-exitoso" element={<Navigate to="/pago/exito" replace />} />
        <Route path="/pago-fallido" element={<Navigate to="/pago/error" replace />} />
        <Route path="/administrador" element={<ProtectorAdmin />}>
          <Route element={<PanelAdmin />}>
            <Route index element={<Administrador />} />
            <Route path="crear" element={<FormularioProducto />} />
            <Route path="editar/:id" element={<FormularioProducto />} />
            <Route path="categorias" element={<AdminCategorias />} />
            <Route path="usuarios" element={<AdminUsuarios />} />
          </Route>
        </Route>
        <Route path="*" element={<Error404 />} />
      </Routes>
      <Footer />
      {!isAuthenticated && (
        <>
          <LoginModal
            isOpen={isLoginOpen && !rutaPublicaSinModal}
            onClose={() => setIsLoginOpen(false)}
            onOpenRegister={() => {
              setIsLoginOpen(false);
              setIsRegisterOpen(true);
            }}
            onForgotPassword={() => {
              setIsLoginOpen(false);
              setIsRegisterOpen(false);
              navigate(RUTA_RECUPERACION);
            }}
          />

          <RegisterModal
            isOpen={isRegisterOpen && !rutaPublicaSinModal}
            onClose={() => setIsRegisterOpen(false)}
            onOpenLogin={() => {
              setIsRegisterOpen(false);
              setIsLoginOpen(true);
            }}
          />
        </>
      )}
    </AppContext.Provider>
  );
}
function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <FavoritosProvider>
          <AppContent />
        </FavoritosProvider>
      </BrowserRouter>
    </AuthProvider>
  );
}
export default App;
