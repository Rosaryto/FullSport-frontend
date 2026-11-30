import { useEffect, useState } from "react";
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
import type { ProductoCatalogo } from "./helpers/catalogo";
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

const CLAVE_FAVORITOS = "fullsport:favoritos";

function leerFavoritos(): ProductoCatalogo[] {
  try {
    const guardados: unknown = JSON.parse(localStorage.getItem(CLAVE_FAVORITOS) ?? "[]");
    return Array.isArray(guardados) ? guardados.filter(
      (producto) => typeof producto?._id === "string" && typeof producto.nombre === "string" &&
        typeof producto.precio === "number",
    ) : [];
  } catch {
    return [];
  }
}

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [favoritos, setFavoritos] = useState(leerFavoritos);
  const alternarFavorito = (producto: ProductoCatalogo) => {
    setFavoritos((actuales) => actuales.some(({ _id }) => _id === producto._id)
      ? actuales.filter(({ _id }) => _id !== producto._id)
      : [...actuales, producto]);
  };

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE_FAVORITOS, JSON.stringify(favoritos));
    } catch {
      // Los favoritos siguen disponibles durante esta visita.
    }
  }, [favoritos]);
  const [cantidadCarrito, setCantidadCarrito] = useState(0);
  const [isLoginOpen, setIsLoginOpen] = useState(true);

  // En la ruta de recuperación el login nunca se muestra (aunque
  // isLoginOpen siga en true): se deriva, sin tocar el estado.
  const enRecuperacion = location.pathname === RUTA_RECUPERACION;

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

  if (isLoading) {
    return <PantallaCarga texto="Cargando FULL SPORT..." />;
  }

  return (
    <AppContext.Provider
      value={{
        favoritos,
        cantidadFavoritos: favoritos.length,
        alternarFavorito,
        cantidadCarrito,
        setCantidadCarrito,
      }}
    >
      {/* Los contadores llegan al Navbar por AppContext (useAppContext);
          acá solo se pasan las acciones de sesión. Se navega a "/" para
          que los modales no queden suprimidos en /RecuperarPassword. */}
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
            isOpen={isLoginOpen && !enRecuperacion}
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
            isOpen={isRegisterOpen}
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
