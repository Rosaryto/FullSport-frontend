import { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext.tsx";
import LoginModal from "./auth/LoginModal.tsx";
import RegisterModal from "./auth/RegisterModal.tsx";
import { BrowserRouter, Routes, Route } from "react-router";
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

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [usuarioLogueado, setUsuarioLogueado] = useState(false);
  const [esAdmin, setEsAdmin] = useState(false);
  const [cantidadFavoritos, setCantidadFavoritos] = useState(0);
  const [cantidadCarrito, setCantidadCarrito] = useState(0);
  const [isLoginOpen, setIsLoginOpen] = useState(true);

  if (isLoading) {
    return <div>Cargando FULL SPORT...</div>;
  }
  return (
    <AppContext.Provider
      value={{
        usuarioLogueado,
        setUsuarioLogueado,
        esAdmin,
        setEsAdmin,
        cantidadFavoritos,
        setCantidadFavoritos,
        cantidadCarrito,
        setCantidadCarrito,
      }}
    >
      <BrowserRouter>
        <Menu />
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/producto/:id" element={<DetalleProducto />} />
          <Route path="/carrito" element={<Carrito />} />
          <Route path="/favoritos" element={<Favoritos />} />
          <Route path="/busqueda" element={<Busqueda />} />
          <Route
            path="/RecuperarPassword"
            element={
              <RecuperarPassword
                onBackToLogin={() => {
                  setIsLoginOpen(true);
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
              isOpen={isLoginOpen}
              onClose={() => setIsLoginOpen(false)}
              onOpenRegister={() => {
                setIsLoginOpen(false);
                setIsRegisterOpen(true);
              }}
              onForgotPassword={() => {
                setIsLoginOpen(false);
                setIsForgotPasswordOpen(true);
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
            {isForgotPasswordOpen && (
              <RecuperarPassword
                onBackToLogin={() => {
                  setIsForgotPasswordOpen(false);
                  setIsLoginOpen(true);
                }}
              />
            )}
          </>
        )}
      </BrowserRouter>
    </AppContext.Provider>
  );
}
function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
export default App;
