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
  const [favoritos, setFavoritos] = useState<ReadonlySet<string>>(() => new Set());
  const [carrito, setCarrito] = useState<ReadonlySet<string>>(() => new Set());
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
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-negro px-6 py-10 text-center">
        <p className="font-display text-4xl uppercase tracking-wide text-white sm:text-5xl">
          Full Sport
        </p>

        <div className="mt-5 h-1.5 w-24 rounded-full bg-lima" />

        <p
          className="mt-6 text-sm font-semibold uppercase tracking-[0.25em] text-lima sm:text-base"
          role="status"
          aria-live="polite"
        >
          Cargando FULL SPORT...
        </p>

        <p className="mt-3 text-xs font-medium tracking-[0.18em] text-gris sm:text-sm">
          TU RENDIMIENTO COMIENZA AQUÍ
        </p>
      </div>
    );
  }

  return (
    <AppContext.Provider
      value={{
        cantidadFavoritos: cantidadFavoritos + favoritos.size,
        setCantidadFavoritos,
        cantidadCarrito: cantidadCarrito + carrito.size,
        setCantidadCarrito,
        favoritos,
        carrito,
        alternarFavorito: (id) => setFavoritos((actuales) => {
          const siguientes = new Set(actuales);
          if (!siguientes.delete(id)) siguientes.add(id);
          return siguientes;
        }),
        agregarAlCarrito: (id) => setCarrito((actual) => actual.has(id) ? actual : new Set([...actual, id])),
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
          <Route index element={<Administrador />} />
          <Route path="crear" element={<FormularioProducto />} />
          <Route path="editar/:id" element={<FormularioProducto />} />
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
