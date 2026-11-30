import { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext.tsx";
import LoginModal from "./auth/LoginModal.tsx";
import RegisterModal from "./auth/RegisterModal.tsx";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  useNavigate,
} from "react-router";
import { AppContext } from "./context/AppContext";
import Menu from "./components/shared/Menu";
import Footer from "./components/shared/Footer";
import PantallaCarga from "./components/shared/PantallaCarga";
import Inicio from "./components/pages/Inicio";
import DetalleProducto from "./components/pages/DetalleProducto";
import Carrito from "./components/pages/Carrito";
import Favoritos from "./components/pages/Favoritos";
import Busqueda from "./components/pages/Busqueda";
import RecuperarPassword from "./components/pages/RecuperarPassword.tsx";
import Contacto from "./components/pages/Contacto";
import Ayuda from "./components/pages/Ayuda";
import PagoExitoso from "./components/pages/PagoExitoso";
import PagoFallido from "./components/pages/PagoFallido";
import Administrador from "./components/pages/Administrador";
import FormularioProducto from "./components/pages/FormularioProducto";
import PanelAdmin from "./components/pages/administrador/PanelAdmin";
import AdminCategorias from "./components/pages/administrador/AdminCategorias";
import AdminUsuarios from "./components/pages/administrador/AdminUsuarios";
import Error404 from "./components/pages/Error404";
import ProtectorAdmin from "./components/routes/ProtectorAdmin";

const RUTA_RECUPERACION = "/RecuperarPassword";

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [cantidadFavoritos, setCantidadFavoritos] = useState(0);
  const [cantidadCarrito, setCantidadCarrito] = useState(0);
  const [isLoginOpen, setIsLoginOpen] = useState(true);

  const rutaActual = location.pathname.toLowerCase().replace(/\/+$/, "");
  const enAtencion = rutaActual === "/contacto" || rutaActual === "/ayuda";
  const rutaPublicaSinModal = enAtencion || rutaActual === RUTA_RECUPERACION.toLowerCase();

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
        cantidadFavoritos,
        setCantidadFavoritos,
        cantidadCarrito,
        setCantidadCarrito,
      }}
    >
      {/* Los contadores llegan al Navbar por AppContext (useAppContext);
          acá solo se pasan las acciones de sesión. Se navega a "/" para
          que los modales puedan abrirse desde las páginas de acceso público. */}
      <Menu
        onOpenLogin={() => {
          navigate("/");
          setIsRegisterOpen(false);
          setIsLoginOpen(true);
        }}
        onOpenRegister={() => {
          navigate("/");
          setIsLoginOpen(false);
          setIsRegisterOpen(true);
        }}
      />
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/producto/:id" element={<DetalleProducto />} />
        <Route path="/carrito" element={<Carrito />} />
        <Route path="/favoritos" element={<Favoritos />} />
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
        <Route path="/pago-exitoso" element={<PagoExitoso />} />
        <Route path="/pago-fallido" element={<PagoFallido />} />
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
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  );
}
export default App;
